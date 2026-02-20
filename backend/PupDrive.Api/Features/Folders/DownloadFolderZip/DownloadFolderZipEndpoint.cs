using PupDrive.Infrastructure.Data;
using StashPup.Core.Interfaces;

namespace PupDrive.Features.Folders.DownloadFolderZip;

public static class DownloadFolderZipEndpoint
{
    public static RouteHandlerBuilder Map(RouteGroupBuilder group)
    {
        return group.MapGet("/{folderId:guid}/download", async (
            Guid driveId,
            Guid folderId,
            AppDbContext db,
            HttpContext context,
            IFileStorage fileStorage) =>
        {
            var (zipStream, folderName) = await DownloadFolderZipHandler.ExecuteAsync(
                driveId, folderId, db, context, fileStorage);

            return Results.File(
                zipStream,
                contentType: "application/zip",
                fileDownloadName: $"{folderName}.zip");
        });
    }
}
