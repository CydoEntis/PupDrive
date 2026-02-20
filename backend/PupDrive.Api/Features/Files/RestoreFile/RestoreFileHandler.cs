using ErrorHound.BuiltIn;
using Microsoft.EntityFrameworkCore;
using PupDrive.Features.Files.Models;
using PupDrive.Features.Shared.Constants;
using PupDrive.Features.Shared.Extensions;
using PupDrive.Infrastructure.Data;

namespace PupDrive.Features.Files.RestoreFile;

public static class RestoreFileHandler
{
    public static async Task<FileResponse> ExecuteAsync(
        Guid driveId,
        Guid fileId,
        AppDbContext db,
        HttpContext context)
    {
        var userId = context.GetCurrentUserId();

        var isMember = await db.DriveMembers
            .AnyAsync(m => m.DriveId == driveId && m.UserId == userId);

        if (!isMember)
            throw new ForbiddenError(ErrorMessages.NotDriveMember);

        var file = await db.DriveFiles
            .IgnoreQueryFilters()
            .Include(f => f.Uploader)
            .FirstOrDefaultAsync(f => f.Id == fileId && f.DriveId == driveId)
            ?? throw new NotFoundError(ErrorMessages.FileNotFound);

        if (!file.IsDeleted)
            throw new BadRequestError("File is not in trash.");

        file.IsDeleted = false;
        file.DeletedAt = null;
        await db.SaveChangesAsync();

        var uploaderName = file.Uploader.Name ?? file.Uploader.Email;

        return new FileResponse(
            Id: file.Id,
            Name: file.Name,
            SizeInBytes: file.SizeInBytes,
            MimeType: file.MimeType,
            DriveId: file.DriveId,
            FolderId: file.FolderId,
            UploaderId: file.UploaderId,
            UploaderName: uploaderName,
            CreatedAt: file.CreatedAt);
    }
}
