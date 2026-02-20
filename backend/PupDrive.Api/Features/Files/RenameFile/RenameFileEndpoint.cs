using PupDrive.Infrastructure.Data;
using SuccessHound.AspNetExtensions;

namespace PupDrive.Features.Files.RenameFile;

public static class RenameFileEndpoint
{
    public static RouteHandlerBuilder Map(RouteGroupBuilder group)
    {
        return group.MapPut("/{fileId:guid}",
            async (Guid driveId, Guid fileId, RenameFileRequest request,
                AppDbContext db, HttpContext context) =>
            {
                var response = await RenameFileHandler.ExecuteAsync(driveId, fileId, request, db, context);
                return response.Ok(context);
            });
    }
}
