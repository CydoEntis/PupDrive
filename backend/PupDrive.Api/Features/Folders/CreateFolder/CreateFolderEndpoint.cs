using PupDrive.Infrastructure.Data;
using SuccessHound.AspNetExtensions;

namespace PupDrive.Features.Folders.CreateFolder;

public static class CreateFolderEndpoint
{
    public static RouteHandlerBuilder Map(RouteGroupBuilder group)
    {
        return group.MapPost("/", async (Guid driveId, CreateFolderRequest request, AppDbContext db, HttpContext context) =>
        {
            var result = await CreateFolderHandler.ExecuteAsync(driveId, request, db, context);
            return result.Created($"/api/drives/{driveId}/folders/{result.Id}", context);
        });
    }
}
