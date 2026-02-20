using PupDrive.Infrastructure.Data;

namespace PupDrive.Features.Invites.CancelInvite;

/// <summary>
/// Endpoint mapping for CancelInvite: DELETE /api/drives/{driveId}/invites/{inviteId}
/// </summary>
public static class CancelInviteEndpoint
{
    public static RouteHandlerBuilder Map(RouteGroupBuilder group)
    {
        return group.MapDelete("/{inviteId:guid}", async (
            AppDbContext db,
            HttpContext context,
            Guid driveId,
            Guid inviteId) =>
        {
            await CancelInviteHandler.ExecuteAsync(db, context, driveId, inviteId);
            return Results.NoContent();
        });
    }
}
