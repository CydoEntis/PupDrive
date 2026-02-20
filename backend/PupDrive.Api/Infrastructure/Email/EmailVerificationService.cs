using System.Security.Cryptography;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Options;
using Pawthorize.Abstractions;
using Pawthorize.Services;
using PupDrive.Infrastructure.Data;

namespace PupDrive.Infrastructure.Email;

public class EmailVerificationSettings
{
    public const string SectionName = "Pawthorize:EmailVerification";

    public string BaseUrl { get; set; } = "http://localhost:5173";
    public int TokenLifetimeHours { get; set; } = 24;
}

public class EmailVerificationService : IEmailVerificationService
{
    private readonly IEmailSender _emailSender;
    private readonly IEmailTemplateProvider _templateProvider;
    private readonly ITokenRepository _tokenRepository;
    private readonly AppDbContext _context;
    private readonly EmailVerificationSettings _settings;
    private readonly ILogger<EmailVerificationService> _logger;

    public EmailVerificationService(
        IEmailSender emailSender,
        IEmailTemplateProvider templateProvider,
        ITokenRepository tokenRepository,
        AppDbContext context,
        IOptions<EmailVerificationSettings> settings,
        ILogger<EmailVerificationService> logger)
    {
        _emailSender = emailSender;
        _templateProvider = templateProvider;
        _tokenRepository = tokenRepository;
        _context = context;
        _settings = settings.Value;
        _logger = logger;
    }

    public async Task<string> SendVerificationEmailAsync(string userId, string email,
        CancellationToken cancellationToken = default)
    {
        var user = await _context.Users.FirstOrDefaultAsync(u => u.Id == userId, cancellationToken);
        if (user == null)
        {
            _logger.LogWarning("Attempted to send verification email to non-existent user: {UserId}", userId);
            throw new InvalidOperationException("User not found");
        }

        var token = GenerateSecureToken();
        var tokenHash = HashToken(token);

        await _tokenRepository.StoreTokenAsync(
            user.Id,
            tokenHash,
            TokenType.EmailVerification,
            DateTime.UtcNow.AddHours(_settings.TokenLifetimeHours),
            cancellationToken);

        var verificationLink = $"{_settings.BaseUrl}/verify-email?token={token}";

        var displayName = BuildDisplayName(user.FirstName, user.LastName, email);
        var body = _templateProvider.GetEmailVerificationTemplate(verificationLink, displayName);
        await _emailSender.SendEmailAsync(email, "Verify Your Email Address", body, cancellationToken);

        _logger.LogInformation("Verification email sent to {Email}", email);

        return token;
    }

    public async Task<string?> VerifyEmailAsync(string verificationToken, CancellationToken cancellationToken = default)
    {
        var tokenHash = HashToken(verificationToken);

        var tokenInfo =
            await _tokenRepository.ConsumeTokenAsync(tokenHash, TokenType.EmailVerification, cancellationToken);
        if (tokenInfo == null)
        {
            _logger.LogWarning("Invalid or expired email verification token");
            return null;
        }

        var user = await _context.Users.FirstOrDefaultAsync(u => u.Id == tokenInfo.UserId, cancellationToken);
        if (user == null)
        {
            _logger.LogWarning("User not found for email verification: {UserId}", tokenInfo.UserId);
            return null;
        }

        user.IsEmailVerified = true;
        await _context.SaveChangesAsync(cancellationToken);

        _logger.LogInformation("Email verified for user {UserId}", tokenInfo.UserId);

        return user.Email;
    }

    public async Task ResendVerificationEmailAsync(string userId, string email,
        CancellationToken cancellationToken = default)
    {
        var user = await _context.Users.FirstOrDefaultAsync(u => u.Id == userId, cancellationToken);
        if (user == null)
        {
            _logger.LogWarning("Attempted to resend verification email to non-existent user: {UserId}", userId);
            throw new InvalidOperationException("User not found");
        }

        await _tokenRepository.InvalidateAllTokensForUserAsync(user.Id, TokenType.EmailVerification, cancellationToken);
        await SendVerificationEmailAsync(userId, email, cancellationToken);
    }

    private static string BuildDisplayName(string? firstName, string? lastName, string email)
    {
        var name = $"{firstName} {lastName}".Trim();
        return string.IsNullOrEmpty(name) ? email : name;
    }

    private static string GenerateSecureToken()
    {
        var bytes = new byte[32];
        using var rng = RandomNumberGenerator.Create();
        rng.GetBytes(bytes);
        return Convert.ToBase64String(bytes).Replace("+", "-").Replace("/", "_").TrimEnd('=');
    }

    private static string HashToken(string token)
    {
        var bytes = System.Text.Encoding.UTF8.GetBytes(token);
        var hash = SHA256.HashData(bytes);
        return Convert.ToBase64String(hash);
    }
}
