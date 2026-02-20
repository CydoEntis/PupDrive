using PupDrive.Infrastructure.Data;
using SuccessHound.AspNetExtensions;

namespace PupDrive.Features.Drives.CreateDrive;

public static class CreateDriveEndpoint
{
    public static RouteHandlerBuilder Map(RouteGroupBuilder group)
    {
        return group.MapPost("/", async (AppDbContext db, HttpContext context, CreateDriveRequest request) =>
        {
            var response = await CreateDriveHandler.ExecuteAsync(db, context, request);
            return response.Created($"/api/drives/{response.Id}", context);
        });
    }
}
