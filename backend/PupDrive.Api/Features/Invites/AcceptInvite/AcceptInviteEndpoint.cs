using PupDrive.Infrastructure.Data;
using SuccessHound.AspNetExtensions;

namespace PupDrive.Features.Invites.AcceptInvite;

/// <summary>
/// Endpoint mapping for AcceptInvite: POST /api/invite/token/{token}/accept
/// </summary>
public static class AcceptInviteEndpoint
{
    public static RouteHandlerBuilder Map(RouteGroupBuilder group)
    {
        return group.MapPost("/token/{token}/accept", async (
            AppDbContext db,
            HttpContext context,
            string token) =>
        {
            var response = await AcceptInviteHandler.ExecuteAsync(db, context, token);
            return response.Ok(context);
        });
    }
}
