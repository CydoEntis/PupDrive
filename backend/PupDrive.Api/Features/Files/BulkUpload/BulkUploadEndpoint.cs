using Microsoft.AspNetCore.Mvc;
using PupDrive.Infrastructure.Data;
using StashPup.Core.Interfaces;
using SuccessHound.AspNetExtensions;

namespace PupDrive.Features.Files.BulkUpload;

public static class BulkUploadEndpoint
{
    public static RouteHandlerBuilder Map(RouteGroupBuilder group)
    {
        return group.MapPost("/upload-multiple",
            async (Guid driveId, [FromForm] IFormFileCollection files, [FromForm] Guid? folderId,
                AppDbContext db, IFileStorage storage, HttpContext context) =>
            {
                var response = await BulkUploadHandler.ExecuteAsync(driveId, files, folderId, db, storage, context);
                return response.Ok(context);
            })
            .DisableAntiforgery();
    }
}
