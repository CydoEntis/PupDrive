using ErrorHound.BuiltIn;
using Microsoft.EntityFrameworkCore;
using PupDrive.Domain.Entities;
using PupDrive.Features.Shared.Constants;
using PupDrive.Features.Shared.Extensions;
using PupDrive.Infrastructure.Data;
using StashPup.Core.Interfaces;

namespace PupDrive.Features.Files.PermanentDeleteFile;

public static class PermanentDeleteFileHandler
{
    public static async Task ExecuteAsync(
        Guid driveId,
        Guid fileId,
        AppDbContext db,
        IFileStorage storage,
        HttpContext context)
    {
        var userId = context.GetCurrentUserId();

        var member = await db.DriveMembers
            .FirstOrDefaultAsync(m => m.DriveId == driveId && m.UserId == userId)
            ?? throw new ForbiddenError(ErrorMessages.NotDriveMember);

        if (member.Role == DriveRole.Member)
            throw new ForbiddenError(ErrorMessages.OwnersAndManagersOnly);

        var file = await db.DriveFiles
            .IgnoreQueryFilters()
            .FirstOrDefaultAsync(f => f.Id == fileId && f.DriveId == driveId)
            ?? throw new NotFoundError(ErrorMessages.FileNotFound);

        await storage.DeleteAsync(file.StorageFileId);

        db.DriveFiles.Remove(file);
        await db.SaveChangesAsync();
    }
}
