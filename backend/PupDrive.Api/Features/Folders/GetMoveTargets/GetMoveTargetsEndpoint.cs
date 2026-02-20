using PupDrive.Infrastructure.Data;
using SuccessHound.AspNetExtensions;

namespace PupDrive.Features.Folders.GetMoveTargets;

public static class GetMoveTargetsEndpoint
{
    public static RouteHandlerBuilder Map(RouteGroupBuilder group)
    {
        return group.MapGet("/available-move-targets", async (
            Guid driveId,
            Guid? excludeFolderId,
            AppDbContext db,
            HttpContext context) =>
        {
            var result = await GetMoveTargetsHandler.ExecuteAsync(driveId, excludeFolderId, db, context);
            return result.Ok(context);
        });
    }
}
