using PupDrive.Infrastructure.Data;
using StashPup.Core.Interfaces;

namespace PupDrive.Features.Drives.DeleteDrive;

public static class DeleteDriveEndpoint
{
    public static RouteHandlerBuilder Map(RouteGroupBuilder group)
    {
        return group.MapDelete("/{driveId:guid}",
            async (AppDbContext db, IFileStorage storage, HttpContext context, Guid driveId) =>
            {
                await DeleteDriveHandler.ExecuteAsync(db, storage, context, driveId);
                return SuccessHound.AspNetExtensions.SuccessHoundResultsExtensions.Deleted();
            });
    }
}
