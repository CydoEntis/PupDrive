using Microsoft.AspNetCore.Mvc;
using PupDrive.Infrastructure.Data;
using PupDrive.Infrastructure.FileStorage;
using SuccessHound.AspNetExtensions;

namespace PupDrive.Features.Account.UploadAvatar;

/// <summary>
/// Endpoint mapping for UploadAvatar: POST /api/account/avatar
/// </summary>
public static class UploadAvatarEndpoint
{
    public static RouteHandlerBuilder Map(RouteGroupBuilder group)
    {
        return group.MapPost("/avatar",
            async ([FromForm] IFormFile file, AppDbContext db, IFileStorageService fileStorage, HttpContext context) =>
            {
                var response = await UploadAvatarHandler.ExecuteAsync(file, db, fileStorage, context);
                return response.Ok(context);
            })
            .DisableAntiforgery(); // Required for multipart/form-data
    }
}
