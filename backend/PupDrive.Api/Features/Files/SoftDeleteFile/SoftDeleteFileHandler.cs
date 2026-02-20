using ErrorHound.BuiltIn;
using Microsoft.EntityFrameworkCore;
using PupDrive.Domain.Entities;
using PupDrive.Features.Shared.Constants;
using PupDrive.Features.Shared.Extensions;
using PupDrive.Infrastructure.Data;

namespace PupDrive.Features.Files.SoftDeleteFile;

public static class SoftDeleteFileHandler
{
    public static async Task ExecuteAsync(
        Guid driveId,
        Guid fileId,
        AppDbContext db,
        HttpContext context)
    {
        var userId = context.GetCurrentUserId();

        var member = await db.DriveMembers
            .FirstOrDefaultAsync(m => m.DriveId == driveId && m.UserId == userId)
            ?? throw new ForbiddenError(ErrorMessages.NotDriveMember);

        var file = await db.DriveFiles
            .FirstOrDefaultAsync(f => f.Id == fileId && f.DriveId == driveId)
            ?? throw new NotFoundError(ErrorMessages.FileNotFound);

        if (member.Role == DriveRole.Member && file.UploaderId != userId)
            throw new ForbiddenError("Members can only delete their own uploads.");

        file.IsDeleted = true;
        file.DeletedAt = DateTime.UtcNow;
        file.DeletedByUserId = userId;
        await db.SaveChangesAsync();
    }
}
