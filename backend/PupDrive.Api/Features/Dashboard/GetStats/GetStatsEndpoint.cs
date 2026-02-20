using PupDrive.Infrastructure.Data;
using SuccessHound.AspNetExtensions;

namespace PupDrive.Features.Dashboard.GetStats;

public static class GetStatsEndpoint
{
    public static RouteHandlerBuilder Map(RouteGroupBuilder group)
    {
        return group.MapGet("/stats", async (AppDbContext db, HttpContext context) =>
        {
            var response = await GetStatsHandler.ExecuteAsync(db, context);
            return response.Ok(context);
        });
    }
}
