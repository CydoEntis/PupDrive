using System.Reflection;
using Pawthorize.Abstractions;

namespace PupDrive.Infrastructure.Email;

public class EmailTemplateProvider : IEmailTemplateProvider
{
    private static readonly Assembly Assembly = typeof(EmailTemplateProvider).Assembly;

    private static string LoadTemplate(string name)
    {
        var resourceName = $"PupDrive.Infrastructure.Email.Templates.{name}.html";
        using var stream = Assembly.GetManifestResourceStream(resourceName)
            ?? throw new InvalidOperationException($"Email template '{name}' not found. Expected embedded resource: {resourceName}");
        using var reader = new StreamReader(stream);
        return reader.ReadToEnd();
    }

    private static string WrapInLayout(string heading, string bodyContent, string footerNote)
    {
        return LoadTemplate("Layout")
            .Replace("{{HEADING}}", heading)
            .Replace("{{BODY_CONTENT}}", bodyContent)
            .Replace("{{FOOTER_NOTE}}", footerNote);
    }

    /// <summary>
    /// Pawthorize passes (verificationUrl, userEmail).
    /// PupDrive's EmailVerificationService overrides the second param with the user's display name.
    /// </summary>
    public string GetEmailVerificationTemplate(string verificationUrl, string userDisplayName)
    {
        var body = LoadTemplate("VerifyEmail")
            .Replace("{{USER_DISPLAY_NAME}}", userDisplayName)
            .Replace("{{ACTION_URL}}", verificationUrl);

        return WrapInLayout("Verify Your Email", body, "If you didn't create an account, you can safely ignore this email.");
    }

    /// <summary>
    /// Pawthorize passes (resetUrl, userEmail).
    /// </summary>
    public string GetPasswordResetTemplate(string resetUrl, string userEmail)
    {
        var body = LoadTemplate("ResetPassword")
            .Replace("{{USER_EMAIL}}", userEmail)
            .Replace("{{ACTION_URL}}", resetUrl);

        return WrapInLayout("Password Reset", body, "If you didn't request this, you can safely ignore this email.");
    }

    /// <summary>
    /// Pawthorize passes (verificationUrl, newEmail, oldEmail).
    /// </summary>
    public string GetEmailChangeVerificationTemplate(string verificationUrl, string newEmail, string oldEmail)
    {
        var body = LoadTemplate("VerifyEmailChange")
            .Replace("{{OLD_EMAIL}}", oldEmail)
            .Replace("{{NEW_EMAIL}}", newEmail)
            .Replace("{{ACTION_URL}}", verificationUrl);

        return WrapInLayout("Confirm Email Change", body, "If you didn't request this change, you can safely ignore this email.");
    }

    /// <summary>
    /// Pawthorize passes (oldEmail, newEmail, applicationName).
    /// </summary>
    public string GetEmailChangeNotificationTemplate(string oldEmail, string newEmail, string applicationName)
    {
        var body = LoadTemplate("EmailChangeNotification")
            .Replace("{{OLD_EMAIL}}", oldEmail)
            .Replace("{{NEW_EMAIL}}", newEmail)
            .Replace("{{APPLICATION_NAME}}", applicationName);

        return WrapInLayout("Email Address Changed", body, "If you didn't make this change, please contact support immediately.");
    }
}
