using PupDrive.Infrastructure.Data;
using SuccessHound.AspNetExtensions;

namespace PupDrive.Features.Admin.DeleteExpiredInvites;

/// <summary>
/// Endpoint mapping for DeleteExpiredInvites: DELETE /api/admin/invites/expired
/// </summary>
public static class DeleteExpiredInvitesEndpoint
{
    public static RouteHandlerBuilder Map(RouteGroupBuilder group)
    {
        return group.MapDelete("/invites/expired", async (AppDbContext db, HttpContext context) =>
        {
            var deletedCount = await DeleteExpiredInvitesHandler.ExecuteAsync(db);
            return new { message = $"{deletedCount} expired/used invite(s) deleted", deletedCount }.Ok(context);
        });
    }
}
