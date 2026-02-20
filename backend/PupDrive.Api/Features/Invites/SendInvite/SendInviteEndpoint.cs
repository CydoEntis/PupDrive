using PupDrive.Infrastructure.Data;
using SuccessHound.AspNetExtensions;

namespace PupDrive.Features.Invites.SendInvite;

/// <summary>
/// Endpoint mapping for SendInvite: POST /api/invite
/// </summary>
public static class SendInviteEndpoint
{
    public static RouteHandlerBuilder Map(RouteGroupBuilder group)
    {
        return group.MapPost("/", async (
            AppDbContext db,
            HttpContext context,
            SendInviteRequest request) =>
        {
            var response = await SendInviteHandler.ExecuteAsync(db, context, request);
            return response.Created($"/api/invite/token/{response.Id}", context);
        });
    }
}
