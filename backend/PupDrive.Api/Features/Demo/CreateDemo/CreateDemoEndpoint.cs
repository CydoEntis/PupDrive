using PupDrive.Infrastructure.Data;
using StashPup.Core.Interfaces;

namespace PupDrive.Features.Demo.CreateDemo;

public static class CreateDemoEndpoint
{
    public static RouteHandlerBuilder Map(RouteGroupBuilder group)
    {
        return group.MapPost("/", async (AppDbContext db, IFileStorage storage) =>
        {
            return await CreateDemoHandler.ExecuteAsync(db, storage);
        }).AllowAnonymous();
    }
}
