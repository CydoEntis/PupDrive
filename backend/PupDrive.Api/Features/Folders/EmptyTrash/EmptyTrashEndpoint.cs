using PupDrive.Infrastructure.Data;
using SuccessHound.AspNetExtensions;
using StashPup.Core.Interfaces;

namespace PupDrive.Features.Folders.EmptyTrash;

public static class EmptyTrashEndpoint
{
    public static RouteHandlerBuilder Map(RouteGroupBuilder group)
    {
        return group.MapDelete("/trash", async (
            Guid driveId,
            AppDbContext db,
            HttpContext context,
            IFileStorage fileStorage) =>
        {
            await EmptyTrashHandler.ExecuteAsync(driveId, db, context, fileStorage);
            return SuccessHound.AspNetExtensions.SuccessHoundResultsExtensions.Deleted();
        });
    }
}
