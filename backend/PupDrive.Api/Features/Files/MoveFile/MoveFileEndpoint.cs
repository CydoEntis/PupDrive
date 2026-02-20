using PupDrive.Infrastructure.Data;
using SuccessHound.AspNetExtensions;

namespace PupDrive.Features.Files.MoveFile;

public static class MoveFileEndpoint
{
    public static RouteHandlerBuilder Map(RouteGroupBuilder group)
    {
        return group.MapPut("/{fileId:guid}/move",
            async (Guid driveId, Guid fileId, MoveFileRequest request,
                AppDbContext db, HttpContext context) =>
            {
                var response = await MoveFileHandler.ExecuteAsync(driveId, fileId, request, db, context);
                return response.Ok(context);
            });
    }
}
