using PupDrive.Infrastructure.Data;
using SuccessHound.AspNetExtensions;

namespace PupDrive.Features.Folders.RestoreFolder;

public static class RestoreFolderEndpoint
{
    public static RouteHandlerBuilder Map(RouteGroupBuilder group)
    {
        return group.MapPut("/{folderId:guid}/restore", async (Guid driveId, Guid folderId, AppDbContext db, HttpContext context) =>
        {
            var result = await RestoreFolderHandler.ExecuteAsync(driveId, folderId, db, context);
            return result.Updated(context);
        });
    }
}
