using PupDrive.Infrastructure.Data;
using SuccessHound.AspNetExtensions;
using StashPup.Core.Interfaces;

namespace PupDrive.Features.Folders.PermanentDeleteFolder;

public static class PermanentDeleteFolderEndpoint
{
    public static RouteHandlerBuilder Map(RouteGroupBuilder group)
    {
        return group.MapDelete("/{folderId:guid}/permanent", async (
            Guid driveId,
            Guid folderId,
            AppDbContext db,
            HttpContext context,
            IFileStorage fileStorage) =>
        {
            await PermanentDeleteFolderHandler.ExecuteAsync(driveId, folderId, db, context, fileStorage);
            return SuccessHound.AspNetExtensions.SuccessHoundResultsExtensions.Deleted();
        });
    }
}
