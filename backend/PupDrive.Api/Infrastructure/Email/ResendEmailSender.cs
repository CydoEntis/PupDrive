using System.Reflection;
using Microsoft.Extensions.Options;
using Pawthorize.Abstractions;
using Resend;

namespace PupDrive.Infrastructure.Email;

public class ResendEmailSettings
{
    public const string SectionName = "Resend";

    public string ApiKey { get; set; } = string.Empty;
    public string FromEmail { get; set; } = string.Empty;
    public string FromName { get; set; } = "PupDrive";
}

public class ResendEmailSender : IEmailSender
{
    private static readonly Lazy<byte[]> LogoBytes = new(() =>
    {
        var assembly = typeof(ResendEmailSender).Assembly;
        const string resourceName = "PupDrive.Infrastructure.Email.Templates.placeholder_logo_small.png";
        using var stream = assembly.GetManifestResourceStream(resourceName)
            ?? throw new InvalidOperationException($"Embedded logo not found: {resourceName}");
        using var ms = new MemoryStream();
        stream.CopyTo(ms);
        return ms.ToArray();
    });

    private readonly IResend _resend;
    private readonly ResendEmailSettings _settings;
    private readonly ILogger<ResendEmailSender> _logger;

    public ResendEmailSender(
        IResend resend,
        IOptions<ResendEmailSettings> settings,
        ILogger<ResendEmailSender> logger)
    {
        _resend = resend;
        _settings = settings.Value;
        _logger = logger;
    }

    public async Task SendEmailAsync(string to, string subject, string body, CancellationToken cancellationToken = default)
    {
        try
        {
            var message = new EmailMessage
            {
                From = $"{_settings.FromName} <{_settings.FromEmail}>",
                Subject = subject,
                HtmlBody = body
            };
            message.To.Add(to);

            message.Attachments ??= [];
            message.Attachments.Add(new EmailAttachment
            {
                Filename = "logo.png",
                Content = LogoBytes.Value,
                ContentType = "image/png",
                ContentId = "logo"
            });

            var response = await _resend.EmailSendAsync(message, cancellationToken);

            _logger.LogInformation("Email sent successfully to {To} with subject {Subject}. Message ID: {MessageId}",
                to, subject, response.Content);
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Failed to send email to {To} with subject {Subject}", to, subject);
            throw;
        }
    }
}
