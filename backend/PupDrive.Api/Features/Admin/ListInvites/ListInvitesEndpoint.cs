using PupDrive.Infrastructure.Data;

namespace PupDrive.Features.Admin.ListInvites;

/// <summary>
/// Endpoint mapping for ListInvites: GET /api/admin/invites
/// </summary>
public static class ListInvitesEndpoint
{
    public static RouteHandlerBuilder Map(RouteGroupBuilder group)
    {
        return group.MapGet("/invites", async (
            AppDbContext db,
            HttpContext context,
            int page = 1,
            int pageSize = 10) =>
        {
            return await ListInvitesHandler.ExecuteAsync(db, context, page, pageSize);
        });
    }
}
