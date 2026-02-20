using PupDrive.Infrastructure.Data;
using SuccessHound.AspNetExtensions;

namespace PupDrive.Features.Folders.SoftDeleteFolder;

public static class SoftDeleteFolderEndpoint
{
    public static RouteHandlerBuilder Map(RouteGroupBuilder group)
    {
        return group.MapDelete("/{folderId:guid}", async (Guid driveId, Guid folderId, AppDbContext db, HttpContext context) =>
        {
            await SoftDeleteFolderHandler.ExecuteAsync(driveId, folderId, db, context);
            return SuccessHound.AspNetExtensions.SuccessHoundResultsExtensions.Deleted();
        });
    }
}
