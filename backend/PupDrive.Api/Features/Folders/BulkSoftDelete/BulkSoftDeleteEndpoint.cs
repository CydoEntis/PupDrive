using PupDrive.Infrastructure.Data;
using SuccessHound.AspNetExtensions;

namespace PupDrive.Features.Folders.BulkSoftDelete;

public static class BulkSoftDeleteEndpoint
{
    public static RouteHandlerBuilder Map(RouteGroupBuilder group)
    {
        return group.MapPost("/bulk-delete", async (Guid driveId, BulkSoftDeleteRequest request, AppDbContext db, HttpContext context) =>
        {
            await BulkSoftDeleteHandler.ExecuteAsync(driveId, request, db, context);
            return SuccessHound.AspNetExtensions.SuccessHoundResultsExtensions.Deleted();
        });
    }
}
