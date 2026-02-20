namespace PupDrive.Features.Dashboard;

public static class DashboardEndpoints
{
    public static void Map(WebApplication app)
    {
        var group = app.MapGroup("/api/dashboard")
            .RequireAuthorization()
            .WithTags("Dashboard");

        GetStats.GetStatsEndpoint.Map(group);
    }
}
