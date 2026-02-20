using PupDrive.Infrastructure.Data;

namespace PupDrive.Features.Members.ListMembers;

/// <summary>
/// Endpoint mapping for ListMembers: GET /api/drives/{driveId}/members
/// </summary>
public static class ListMembersEndpoint
{
    public static RouteHandlerBuilder Map(RouteGroupBuilder group)
    {
        return group.MapGet("/", async (
            AppDbContext db,
            HttpContext context,
            Guid driveId,
            int page = 1,
            int pageSize = 20,
            string? searchTerm = null) =>
        {
            return await ListMembersHandler.ExecuteAsync(db, context, driveId, page, pageSize, searchTerm);
        });
    }
}
