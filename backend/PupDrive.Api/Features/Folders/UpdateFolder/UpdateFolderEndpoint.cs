using PupDrive.Infrastructure.Data;
using SuccessHound.AspNetExtensions;

namespace PupDrive.Features.Folders.UpdateFolder;

public static class UpdateFolderEndpoint
{
    public static RouteHandlerBuilder Map(RouteGroupBuilder group)
    {
        return group.MapPut("/{folderId:guid}", async (Guid driveId, Guid folderId, UpdateFolderRequest request, AppDbContext db, HttpContext context) =>
        {
            var result = await UpdateFolderHandler.ExecuteAsync(driveId, folderId, request, db, context);
            return result.Updated(context);
        });
    }
}
