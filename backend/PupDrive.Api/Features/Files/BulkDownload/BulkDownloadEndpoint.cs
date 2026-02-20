using PupDrive.Infrastructure.Data;
using StashPup.Core.Interfaces;

namespace PupDrive.Features.Files.BulkDownload;

public static class BulkDownloadEndpoint
{
    public static RouteHandlerBuilder Map(RouteGroupBuilder group)
    {
        return group.MapPost("/bulk-download",
            async (Guid driveId, BulkDownloadRequest request,
                AppDbContext db, IFileStorage storage, HttpContext context) =>
            {
                return await BulkDownloadHandler.ExecuteAsync(driveId, request, db, storage, context);
            });
    }
}
