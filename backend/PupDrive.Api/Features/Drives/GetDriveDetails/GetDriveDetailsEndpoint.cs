using PupDrive.Infrastructure.Data;
using SuccessHound.AspNetExtensions;

namespace PupDrive.Features.Drives.GetDriveDetails;

public static class GetDriveDetailsEndpoint
{
    public static RouteHandlerBuilder Map(RouteGroupBuilder group)
    {
        return group.MapGet("/{driveId:guid}", async (AppDbContext db, HttpContext context, Guid driveId) =>
        {
            var response = await GetDriveDetailsHandler.ExecuteAsync(db, context, driveId);
            return response.Ok(context);
        });
    }
}
