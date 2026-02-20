using Microsoft.EntityFrameworkCore;
using Pawthorize.Abstractions;
using Pawthorize.Services;
using PupDrive.Domain.Entities;
using PupDrive.Infrastructure.Auth;
using PupDrive.Infrastructure.FileStorage;

namespace PupDrive.Infrastructure.Data;

public static class DependencyInjection
{
    public static IServiceCollection AddData(this IServiceCollection services, IConfiguration config)
    {
        services.AddDbContext<AppDbContext>(options =>
            options.UseNpgsql(config.GetConnectionString("DefaultConnection")));

        services.AddScoped<IUserRepository<User>, UserRepository>();
        services.AddScoped<ITokenRepository, TokenRepository>();
        services.AddScoped<IRefreshTokenRepository, RefreshTokenRepository>();
        services.AddScoped<IExternalAuthRepository<User>, ExternalAuthRepository>();
        services.AddScoped<IEmailChangeTokenRepository, EmailChangeTokenRepository>();
        
        services.AddSingleton<IFileStorageService, LocalFileStorageService>();

        return services;
    }
}