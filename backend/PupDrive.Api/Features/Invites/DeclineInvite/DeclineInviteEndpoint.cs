using PupDrive.Infrastructure.Data;
using SuccessHound.AspNetExtensions;

namespace PupDrive.Features.Invites.DeclineInvite;

/// <summary>
/// Endpoint mapping for DeclineInvite: POST /api/invite/token/{token}/decline
/// </summary>
public static class DeclineInviteEndpoint
{
    public static RouteHandlerBuilder Map(RouteGroupBuilder group)
    {
        return group.MapPost("/token/{token}/decline", async (
            AppDbContext db,
            HttpContext context,
            string token) =>
        {
            var response = await DeclineInviteHandler.ExecuteAsync(db, context, token);
            return response.Ok(context);
        });
    }
}
