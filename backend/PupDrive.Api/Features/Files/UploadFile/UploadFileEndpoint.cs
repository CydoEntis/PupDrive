using Microsoft.AspNetCore.Mvc;
using PupDrive.Infrastructure.Data;
using StashPup.Core.Interfaces;
using SuccessHound.AspNetExtensions;

namespace PupDrive.Features.Files.UploadFile;

public static class UploadFileEndpoint
{
    public static RouteHandlerBuilder Map(RouteGroupBuilder group)
    {
        return group.MapPost("/",
            async (Guid driveId, [FromForm] IFormFile file, [FromForm] Guid? folderId,
                AppDbContext db, IFileStorage storage, HttpContext context) =>
            {
                var response = await UploadFileHandler.ExecuteAsync(driveId, file, folderId, db, storage, context);
                return response.Created($"/api/drives/{driveId}/files/{response.Id}", context);
            })
            .DisableAntiforgery();
    }
}
