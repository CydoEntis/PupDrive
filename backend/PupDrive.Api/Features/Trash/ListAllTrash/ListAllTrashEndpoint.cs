using PupDrive.Infrastructure.Data;

namespace PupDrive.Features.Trash.ListAllTrash;

public static class ListAllTrashEndpoint
{
    public static RouteHandlerBuilder Map(RouteGroupBuilder group)
    {
        return group.MapGet("/", async (
            AppDbContext db,
            HttpContext context,
            int? page,
            int? pageSize,
            Guid? driveId,
            string? searchTerm) =>
        {
            return await ListAllTrashHandler.ExecuteAsync(
                db, context,
                page ?? 1,
                pageSize ?? 50,
                driveId,
                searchTerm);
        });
    }
}
