using PupDrive.Infrastructure.Data;

namespace PupDrive.Features.Drives.ListDrives;

public static class ListDrivesEndpoint
{
    public static RouteHandlerBuilder Map(RouteGroupBuilder group)
    {
        return group.MapGet("/", async (
            AppDbContext db,
            HttpContext context,
            int page = 1,
            int pageSize = 10,
            string? searchTerm = null,
            string sortBy = "name",
            bool ascending = true) =>
        {
            return await ListDrivesHandler.ExecuteAsync(db, context, page, pageSize, searchTerm, sortBy, ascending);
        });
    }
}
