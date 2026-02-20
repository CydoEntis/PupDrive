using ErrorHound.BuiltIn;
using Microsoft.EntityFrameworkCore;
using PupDrive.Features.Files.Models;
using PupDrive.Features.Shared.Constants;
using PupDrive.Features.Shared.Extensions;
using PupDrive.Infrastructure.Data;

namespace PupDrive.Features.Files.MoveFile;

public static class MoveFileHandler
{
    public static async Task<FileResponse> ExecuteAsync(
        Guid driveId,
        Guid fileId,
        MoveFileRequest request,
        AppDbContext db,
        HttpContext context)
    {
        var userId = context.GetCurrentUserId();

        var isMember = await db.DriveMembers
            .AnyAsync(m => m.DriveId == driveId && m.UserId == userId);

        if (!isMember)
            throw new ForbiddenError(ErrorMessages.NotDriveMember);

        var file = await db.DriveFiles
            .Include(f => f.Uploader)
            .FirstOrDefaultAsync(f => f.Id == fileId && f.DriveId == driveId)
            ?? throw new NotFoundError(ErrorMessages.FileNotFound);

        var targetFolderExists = await db.DriveFolders
            .AnyAsync(f => f.Id == request.TargetFolderId && f.DriveId == driveId);

        if (!targetFolderExists)
            throw new BadRequestError("Target folder does not exist in this drive.");

        file.FolderId = request.TargetFolderId;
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
