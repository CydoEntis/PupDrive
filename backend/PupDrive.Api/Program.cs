/*
 * PupDrive API - Application Entry Point
 * 
 * CUSTOMIZATION GUIDE:
 * 
 * 1. LOGGING (lines 17-28):
 *    - Change log file path from "logs/pupdrive-.log" to your app name
 *    - Adjust retainedFileCountLimit (default: 7 days)
 *    - Modify output templates for different log formats
 * 
 * 2. CORS (lines 35-46):
 *    - Update "Cors:AllowedOrigins" in appsettings.json for production URLs
 *    - Add/remove headers in WithExposedHeaders() if needed
 * 
 * 3. AUTHENTICATION (lines 48-54):
 *    - Add OAuth providers: .AddGitHub(), .AddMicrosoft(), .AddFacebook()
 *    - Remove .AddGoogle() or .AddDiscord() if not needed
 *    - Configure providers in appsettings.json
 * 
 * 4. CUSTOM ENDPOINTS (lines 94-96):
 *    - Add your own endpoint groups: app.MapYourEndpoints()
 *    - Place endpoint files in Endpoints/ folder
 * 
 * 5. HEALTH CHECKS (line 65):
 *    - Add custom health checks: .AddCheck<YourHealthCheck>("your-check")
 *    - Monitor at /health endpoint
 */

using System.Security.Claims;
using Microsoft.EntityFrameworkCore;
using Pawthorize.Extensions;
using PupDrive.Domain.Entities;
using PupDrive.Features.Admin;
using PupDrive.Features.Account;
using PupDrive.Features.Drives;
using PupDrive.Features.Files;
using PupDrive.Features.Folders;
using PupDrive.Features.Members;
using PupDrive.Features.Invites;
using PupDrive.Features.Dashboard;
using PupDrive.Features.Trash;
using PupDrive.Features.Demo;
using PupDrive.Infrastructure;
using PupDrive.Infrastructure.Data;
using Serilog;
using SuccessHound.Extensions;
using SuccessHound.Defaults;
using SuccessHound.Pagination;
using SuccessHound.AspNetExtensions;
using StashPup.AspNetCore.Extensions;


var builder = WebApplication.CreateBuilder(args);

// LOGGING: Configure Serilog for structured logging
// Customize: Change log file name, retention period, or output format
Log.Logger = new LoggerConfiguration()
    .ReadFrom.Configuration(builder.Configuration)
    .Enrich.FromLogContext()
    .Enrich.WithEnvironmentName()
    .Enrich.WithMachineName()
    .Enrich.WithThreadId()
    .WriteTo.Console(
        outputTemplate: "[{Timestamp:HH:mm:ss} {Level:u3}] {SourceContext}{NewLine}{Message:lj}{NewLine}{Exception}")
    .WriteTo.File(
        path: "logs/pupdrive-.log",  // Change "pupdrive" to your app name
        rollingInterval: RollingInterval.Day,
        retainedFileCountLimit: 7,  // Keep 7 days of logs
        outputTemplate: "{Timestamp:yyyy-MM-dd HH:mm:ss.fff zzz} [{Level:u3}] {SourceContext} {Message:lj}{NewLine}{Exception}")
    .CreateLogger();

builder.Host.UseSerilog();

// API DOCUMENTATION: Swagger/OpenAPI
builder.Services.AddEndpointsApiExplorer();
builder.Services.AddSwaggerGen();

// CORS: Configure allowed frontend origins
// Customize: Update appsettings.json "Cors:AllowedOrigins" for your frontend URLs
var allowedOrigins = builder.Configuration.GetSection("Cors:AllowedOrigins").Get<string[]>() ?? [];
builder.Services.AddCors(options =>
{
    options.AddPolicy("AllowFrontend", policy =>
    {
        policy.WithOrigins(allowedOrigins)
              .AllowAnyHeader()
              .AllowAnyMethod()
              .AllowCredentials()  // Required for cookies (refresh tokens, CSRF)
              .WithExposedHeaders("X-XSRF-TOKEN");  // Expose CSRF token header
    });
});

// DATABASE & APPLICATION SERVICES
// Customize: Add your own services in Infrastructure/DependencyInjection.cs
// NOTE: Must be registered BEFORE AddPawthorize (Pawthorize validates its dependencies at startup)
builder.Services.AddData(builder.Configuration);
builder.Services.AddApplication(builder.Configuration);
builder.Services.AddHostedService<TrashCleanupService>();
builder.Services.AddHostedService<DemoCleanupService>();

// AUTHENTICATION: Pawthorize configuration
// Customize: Add/remove OAuth providers, configure in appsettings.json
builder.Services.AddPawthorize<User>(options =>
{
    options.UseConfiguration(builder.Configuration);  // Load from appsettings.json
    options.UseDefaultFormatters();  // ErrorHound/SuccessHound integration
    options.AddGoogle();   // Remove if not using Google OAuth
    options.AddDiscord();  // Remove if not using Discord OAuth
    options.AddGitHub();   // Remove if not using GitHub OAuth
    // Add more: options.AddMicrosoft(); options.AddFacebook(); etc.
});

// FILE STORAGE: StashPup for file storage abstraction
builder.Services.AddStashPup(builder.Configuration);

// API RESPONSE FORMATTING: SuccessHound for consistent responses
builder.Services.AddSuccessHound(options =>
{
    options.UseFormatter<DefaultSuccessFormatter>();
    options.UsePagination();
});

// HEALTH CHECKS: Monitor application health at /health
// Customize: Add custom health checks for external services
builder.Services.AddHealthChecks()
    .AddDbContextCheck<AppDbContext>("database");

var app = builder.Build();

// DEVELOPMENT ONLY: Seed database with test data
// Customize: Modify DbSeeder.cs to add your own seed data
if (app.Environment.IsDevelopment())
{
    await DbSeeder.SeedAsync(app.Services);
}

// DEVELOPMENT ONLY: Enable Swagger UI at /swagger
if (app.Environment.IsDevelopment())
{
    app.UseSwagger();
    app.UseSwaggerUI();
}

// MIDDLEWARE PIPELINE ORDER MATTERS!
// Customize: Add your own middleware between these in the correct order

app.UseSerilogRequestLogging();  // Log all HTTP requests

app.UseHttpsRedirection();  // Redirect HTTP to HTTPS (recommended for production)

// STATIC FILES: Serve uploaded avatars from wwwroot/
// Customize: Change path in FileStorage configuration (appsettings.json)
app.UseStaticFiles();

app.UseStashPup();  // File serving (local dev)

app.UseCors("AllowFrontend");  // Enable CORS for frontend

app.UseSuccessHound();  // Format API responses consistently

app.UsePawthorize();  // Authentication/authorization middleware

// Demo account restrictions for Pawthorize-managed auth endpoints
app.Use(async (context, next) =>
{
    var path = context.Request.Path.Value ?? "";
    var restrictedPaths = new[] { "/api/auth/change-password", "/api/auth/set-password", "/api/auth/change-email" };

    if (restrictedPaths.Any(p => path.Equals(p, StringComparison.OrdinalIgnoreCase))
        && context.User.Identity?.IsAuthenticated == true)
    {
        var userId = context.User.FindFirstValue(ClaimTypes.NameIdentifier);
        if (!string.IsNullOrEmpty(userId))
        {
            var db = context.RequestServices.GetRequiredService<AppDbContext>();
            var isDemoAccount = await db.Users
                .Where(u => u.Id == userId)
                .Select(u => u.IsDemoAccount)
                .FirstOrDefaultAsync();

            if (isDemoAccount)
            {
                throw new ErrorHound.BuiltIn.ForbiddenError(PupDrive.Features.Shared.Constants.ErrorMessages.DemoRestricted);
            }
        }
    }

    await next();
});

// ENDPOINT MAPPING - Vertical Slice Architecture
// Each feature registers its own endpoints
// Customize: Add your own features here
app.MapPawthorize();          // Auth endpoints (/api/auth/*) - Pawthorize library
AdminEndpoints.Map(app);      // Admin endpoints (/api/admin/*) - Features/Admin/
AccountEndpoints.Map(app);    // Account endpoints (/api/account/*) - Features/Account/
DriveEndpoints.Map(app);      // Drive endpoints (/api/drives/*) - Features/Drives/
FileEndpoints.Map(app);       // File endpoints (/api/drives/{driveId}/files/*) - Features/Files/
FolderEndpoints.Map(app);     // Folder endpoints (/api/drives/{driveId}/folders/*) - Features/Folders/
MemberEndpoints.Map(app);     // Member endpoints (/api/drives/{driveId}/members/*) - Features/Members/
InviteEndpoints.Map(app);     // Invite endpoints (/api/invite/*) - Features/Invites/
DriveInviteEndpoints.Map(app); // Drive-scoped invite endpoints (/api/drives/{driveId}/invites/*) - Features/Invites/
TrashEndpoints.Map(app);      // Trash endpoints (/api/trash/*) - Features/Trash/
DashboardEndpoints.Map(app);  // Dashboard endpoints (/api/dashboard/*) - Features/Dashboard/
DemoEndpoints.Map(app);       // Demo endpoints (/api/demo/*) - Features/Demo/
app.MapHealthChecks("/health");  // Health check endpoint

try
{
    Log.Information("Starting PupDrive API");  // Change "PupDrive" to your app name
    app.Run();
}
catch (Exception ex)
{
    Log.Fatal(ex, "Application terminated unexpectedly");
}
finally
{
    Log.CloseAndFlush();
}