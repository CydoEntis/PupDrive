using Pawthorize.Abstractions;
using Pawthorize.Endpoints.Register;
using Pawthorize.Services;
using PupDrive.Domain.Entities;
using PupDrive.Infrastructure.Auth;
using PupDrive.Infrastructure.Email;
using Resend;

namespace PupDrive.Infrastructure;

public static class DependencyInjection
{
    public static IServiceCollection AddApplication(this IServiceCollection services, IConfiguration configuration)
    {
        services.AddOptions();
        services.Configure<ResendEmailSettings>(configuration.GetSection(ResendEmailSettings.SectionName));
        services.Configure<EmailVerificationSettings>(configuration.GetSection(EmailVerificationSettings.SectionName));

        var resendSettings = configuration.GetSection(ResendEmailSettings.SectionName).Get<ResendEmailSettings>();
        services.AddHttpClient<ResendClient>();
        services.Configure<ResendClientOptions>(o => { o.ApiToken = resendSettings?.ApiKey ?? string.Empty; });
        services.AddTransient<IResend, ResendClient>();

        services.AddScoped<IEmailSender, ResendEmailSender>();
        services.AddScoped<IEmailTemplateProvider, EmailTemplateProvider>();
        services.AddScoped<IEmailVerificationService, Email.EmailVerificationService>();

        services.AddScoped<IUserFactory<User, RegisterRequest>, UserFactory>();

        return services;
    }
}