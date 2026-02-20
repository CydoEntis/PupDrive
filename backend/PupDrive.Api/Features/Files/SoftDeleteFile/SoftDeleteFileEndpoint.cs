using PupDrive.Infrastructure.Data;
using SuccessHound.AspNetExtensions;

namespace PupDrive.Features.Files.SoftDeleteFile;

public static class SoftDeleteFileEndpoint
{
    public static RouteHandlerBuilder Map(RouteGroupBuilder group)
    {
        return group.MapPut("/{fileId:guid}/trash",
            async (Guid driveId, Guid fileId, AppDbContext db, HttpContext context) =>
            {
                await SoftDeleteFileHandler.ExecuteAsync(driveId, fileId, db, context);
                return new { message = "File moved to trash." }.Ok(context);
            });
    }
}
