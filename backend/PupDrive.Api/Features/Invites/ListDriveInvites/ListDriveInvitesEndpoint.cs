using PupDrive.Infrastructure.Data;

namespace PupDrive.Features.Invites.ListDriveInvites;

/// <summary>
/// Endpoint mapping for ListDriveInvites: GET /api/drives/{driveId}/invites
/// </summary>
public static class ListDriveInvitesEndpoint
{
    public static RouteHandlerBuilder Map(RouteGroupBuilder group)
    {
        return group.MapGet("/", async (
            AppDbContext db,
            HttpContext context,
            Guid driveId) =>
        {
            return await ListDriveInvitesHandler.ExecuteAsync(db, context, driveId);
        });
    }
}
