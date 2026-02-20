using PupDrive.Infrastructure.Data;
using StashPup.Core.Interfaces;
using SuccessHound.AspNetExtensions;

namespace PupDrive.Features.Files.PermanentDeleteFile;

public static class PermanentDeleteFileEndpoint
{
    public static RouteHandlerBuilder Map(RouteGroupBuilder group)
    {
        return group.MapDelete("/{fileId:guid}/permanent",
            async (Guid driveId, Guid fileId, AppDbContext db, IFileStorage storage, HttpContext context) =>
            {
                await PermanentDeleteFileHandler.ExecuteAsync(driveId, fileId, db, storage, context);
                return SuccessHoundResultsExtensions.Deleted();
            });
    }
}
