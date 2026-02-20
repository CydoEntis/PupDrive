using PupDrive.Infrastructure.Data;
using StashPup.Core.Interfaces;

namespace PupDrive.Features.Files.DownloadFile;

public static class DownloadFileEndpoint
{
    public static RouteHandlerBuilder Map(RouteGroupBuilder group)
    {
        return group.MapGet("/{fileId:guid}/download",
            async (Guid driveId, Guid fileId, AppDbContext db, IFileStorage storage, HttpContext context) =>
            {
                return await DownloadFileHandler.ExecuteAsync(driveId, fileId, db, storage, context);
            });
    }
}
