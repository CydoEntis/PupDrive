namespace PupDrive.Features.Demo;

public static class DemoEndpoints
{
    public static void Map(WebApplication app)
    {
        var group = app.MapGroup("/api/demo")
            .WithTags("Demo");

        CreateDemo.CreateDemoEndpoint.Map(group);
    }
}
