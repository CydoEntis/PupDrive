using PupDrive.Infrastructure.Data;
using SuccessHound.AspNetExtensions;

namespace PupDrive.Features.Files.BulkSoftDelete;

public static class BulkSoftDeleteEndpoint
{
    public static RouteHandlerBuilder Map(RouteGroupBuilder group)
    {
        return group.MapPost("/bulk-trash",
            async (Guid driveId, BulkSoftDeleteRequest request,
                AppDbContext db, HttpContext context) =>
            {
                var count = await BulkSoftDeleteHandler.ExecuteAsync(driveId, request, db, context);
                return new { message = $"{count} file(s) moved to trash." }.Ok(context);
            });
    }
}
