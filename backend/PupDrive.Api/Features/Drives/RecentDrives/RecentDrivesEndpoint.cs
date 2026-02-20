using PupDrive.Infrastructure.Data;
using SuccessHound.AspNetExtensions;

namespace PupDrive.Features.Drives.RecentDrives;

public static class RecentDrivesEndpoint
{
    public static RouteHandlerBuilder Map(RouteGroupBuilder group)
    {
        return group.MapGet("/recent", async (AppDbContext db, HttpContext context) =>
        {
            var response = await RecentDrivesHandler.ExecuteAsync(db, context);
            return response.Ok(context);
        });
    }
}
