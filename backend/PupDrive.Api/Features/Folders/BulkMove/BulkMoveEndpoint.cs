using PupDrive.Infrastructure.Data;
using SuccessHound.AspNetExtensions;

namespace PupDrive.Features.Folders.BulkMove;

public static class BulkMoveEndpoint
{
    public static RouteHandlerBuilder Map(RouteGroupBuilder group)
    {
        return group.MapPost("/bulk-move", async (Guid driveId, BulkMoveRequest request, AppDbContext db, HttpContext context) =>
        {
            await BulkMoveHandler.ExecuteAsync(driveId, request, db, context);
            return new { message = "Items moved successfully" }.Ok(context);
        });
    }
}
