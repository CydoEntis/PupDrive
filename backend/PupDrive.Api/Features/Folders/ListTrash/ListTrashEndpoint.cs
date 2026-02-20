using PupDrive.Infrastructure.Data;

namespace PupDrive.Features.Folders.ListTrash;

public static class ListTrashEndpoint
{
    public static RouteHandlerBuilder Map(RouteGroupBuilder group)
    {
        return group.MapGet("/trash", async (
            Guid driveId,
            AppDbContext db,
            HttpContext context,
            int? page,
            int? pageSize) =>
        {
            return await ListTrashHandler.ExecuteAsync(
                driveId, db, context,
                page ?? 1,
                pageSize ?? 50);
        });
    }
}
