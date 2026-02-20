using PupDrive.Infrastructure.Data;
using SuccessHound.AspNetExtensions;

namespace PupDrive.Features.Admin.ValidateRegistrationToken;

/// <summary>
/// Endpoint mapping for ValidateRegistrationToken: GET /api/admin/invites/validate/{token}
/// This endpoint does NOT require authorization - it's used by the registration page.
/// Mapped separately outside the admin group in AdminEndpoints.Map().
/// </summary>
public static class ValidateRegistrationTokenEndpoint
{
    public static void Map(WebApplication app)
    {
        app.MapGet("/api/admin/invites/validate/{token}", async (string token, AppDbContext db, HttpContext context) =>
        {
            var result = await ValidateRegistrationTokenHandler.ExecuteAsync(db, token);
            return result.Ok(context);
        })
        .WithTags("Admin")
        .AllowAnonymous();
    }
}
