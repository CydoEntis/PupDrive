using ErrorHound.BuiltIn;
using Microsoft.EntityFrameworkCore;
using PupDrive.Features.Shared.Constants;
using PupDrive.Features.Shared.Extensions;
using PupDrive.Infrastructure.Data;
using StashPup.Core.Interfaces;

namespace PupDrive.Features.Files.DownloadFile;

public static class DownloadFileHandler
{
    public static async Task<Microsoft.AspNetCore.Http.IResult> ExecuteAsync(
        Guid driveId,
        Guid fileId,
        AppDbContext db,
        IFileStorage storage,
        HttpContext context)
    {
        var userId = context.GetCurrentUserId();

        var isMember = await db.DriveMembers
            .AnyAsync(m => m.DriveId == driveId && m.UserId == userId);

        if (!isMember)
            throw new ForbiddenError(ErrorMessages.NotDriveMember);

        var file = await db.DriveFiles
            .FirstOrDefaultAsync(f => f.Id == fileId && f.DriveId == driveId)
            ?? throw new NotFoundError(ErrorMessages.FileNotFound);

        var streamResult = await storage.GetAsync(file.StorageFileId);

        return Results.File(streamResult.Data!, file.MimeType, file.Name);
    }
}
