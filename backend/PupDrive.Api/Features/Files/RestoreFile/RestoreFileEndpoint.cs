using PupDrive.Infrastructure.Data;
using SuccessHound.AspNetExtensions;

namespace PupDrive.Features.Files.RestoreFile;

public static class RestoreFileEndpoint
{
    public static RouteHandlerBuilder Map(RouteGroupBuilder group)
    {
        return group.MapPut("/{fileId:guid}/restore",
            async (Guid driveId, Guid fileId, AppDbContext db, HttpContext context) =>
            {
                var response = await RestoreFileHandler.ExecuteAsync(driveId, fileId, db, context);
                return response.Ok(context);
            });
    }
}
