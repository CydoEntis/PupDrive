using PupDrive.Infrastructure.Data;
using SuccessHound.AspNetExtensions;

namespace PupDrive.Features.Invites.ResendInvite;

/// <summary>
/// Endpoint mapping for ResendInvite: POST /api/drives/{driveId}/invites/{inviteId}/resend
/// </summary>
public static class ResendInviteEndpoint
{
    public static RouteHandlerBuilder Map(RouteGroupBuilder group)
    {
        return group.MapPost("/{inviteId:guid}/resend", async (
            AppDbContext db,
            HttpContext context,
            Guid driveId,
            Guid inviteId) =>
        {
            var response = await ResendInviteHandler.ExecuteAsync(db, context, driveId, inviteId);
            return response.Ok(context);
        });
    }
}
