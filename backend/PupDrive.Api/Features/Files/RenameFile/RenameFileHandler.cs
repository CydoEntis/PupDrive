using ErrorHound.BuiltIn;
using Microsoft.EntityFrameworkCore;
using PupDrive.Features.Files.Models;
using PupDrive.Features.Shared.Constants;
using PupDrive.Features.Shared.Extensions;
using PupDrive.Infrastructure.Data;

namespace PupDrive.Features.Files.RenameFile;

public static class RenameFileHandler
{
    private const int MaxNameLength = 200;

    public static async Task<FileResponse> ExecuteAsync(
        Guid driveId,
        Guid fileId,
        RenameFileRequest request,
        AppDbContext db,
        HttpContext context)
    {
        var userId = context.GetCurrentUserId();

        var isMember = await db.DriveMembers
            .AnyAsync(m => m.DriveId == driveId && m.UserId == userId);

        if (!isMember)
            throw new ForbiddenError(ErrorMessages.NotDriveMember);

        if (string.IsNullOrWhiteSpace(request.Name))
            throw new BadRequestError("File name is required.");

        if (request.Name.Trim().Length > MaxNameLength)
            throw new BadRequestError($"File name must be at most {MaxNameLength} characters.");

        var file = await db.DriveFiles
            .Include(f => f.Uploader)
            .FirstOrDefaultAsync(f => f.Id == fileId && f.DriveId == driveId)
            ?? throw new NotFoundError(ErrorMessages.FileNotFound);

        file.Name = request.Name.Trim();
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
