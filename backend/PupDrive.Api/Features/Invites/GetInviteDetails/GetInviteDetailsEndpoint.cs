using PupDrive.Infrastructure.Data;
using SuccessHound.AspNetExtensions;

namespace PupDrive.Features.Invites.GetInviteDetails;

/// <summary>
/// Endpoint mapping for GetInviteDetails: GET /api/invite/token/{token}
/// No authentication required.
/// </summary>
public static class GetInviteDetailsEndpoint
{
    public static RouteHandlerBuilder Map(RouteGroupBuilder group)
    {
        return group.MapGet("/token/{token}", async (
            AppDbContext db,
            HttpContext context,
            string token) =>
        {
            var response = await GetInviteDetailsHandler.ExecuteAsync(db, token);
            return response.Ok(context);
        });
    }
}
