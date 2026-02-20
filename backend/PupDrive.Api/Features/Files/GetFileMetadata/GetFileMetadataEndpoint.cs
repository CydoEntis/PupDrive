using PupDrive.Infrastructure.Data;
using SuccessHound.AspNetExtensions;

namespace PupDrive.Features.Files.GetFileMetadata;

public static class GetFileMetadataEndpoint
{
    public static RouteHandlerBuilder Map(RouteGroupBuilder group)
    {
        return group.MapGet("/{fileId:guid}",
            async (Guid driveId, Guid fileId, AppDbContext db, HttpContext context) =>
            {
                var response = await GetFileMetadataHandler.ExecuteAsync(driveId, fileId, db, context);
                return response.Ok(context);
            });
    }
}
