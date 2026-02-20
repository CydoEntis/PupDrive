using PupDrive.Infrastructure.Data;
using SuccessHound.AspNetExtensions;

namespace PupDrive.Features.Folders.MoveFolder;

public static class MoveFolderEndpoint
{
    public static RouteHandlerBuilder Map(RouteGroupBuilder group)
    {
        return group.MapPut("/{folderId:guid}/move", async (Guid driveId, Guid folderId, MoveFolderRequest request, AppDbContext db, HttpContext context) =>
        {
            var result = await MoveFolderHandler.ExecuteAsync(driveId, folderId, request, db, context);
            return result.Updated(context);
        });
    }
}
