using PupDrive.Infrastructure.Data;
using StashPup.Core.Interfaces;
using SuccessHound.AspNetExtensions;

namespace PupDrive.Features.Files.BulkPermanentDelete;

public static class BulkPermanentDeleteEndpoint
{
    public static RouteHandlerBuilder Map(RouteGroupBuilder group)
    {
        return group.MapPost("/bulk-delete",
            async (Guid driveId, BulkPermanentDeleteRequest request,
                AppDbContext db, IFileStorage storage, HttpContext context) =>
            {
                var count = await BulkPermanentDeleteHandler.ExecuteAsync(driveId, request, db, storage, context);
                return new { message = $"{count} file(s) permanently deleted." }.Ok(context);
            });
    }
}
