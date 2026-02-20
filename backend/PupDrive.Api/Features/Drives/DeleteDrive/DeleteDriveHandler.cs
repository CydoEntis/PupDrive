using ErrorHound.BuiltIn;
using Microsoft.EntityFrameworkCore;
using PupDrive.Domain.Entities;
using PupDrive.Features.Shared.Constants;
using PupDrive.Features.Shared.Extensions;
using PupDrive.Infrastructure.Data;
using StashPup.Core.Interfaces;

namespace PupDrive.Features.Drives.DeleteDrive;

public static class DeleteDriveHandler
{
    public static async Task ExecuteAsync(
        AppDbContext db,
        IFileStorage storage,
        HttpContext context,
        Guid driveId)
    {
        var userId = context.GetCurrentUserId();

        var member = await db.DriveMembers
            .FirstOrDefaultAsync(dm => dm.DriveId == driveId && dm.UserId == userId);

        if (member is null)
            throw new NotFoundError("Drive not found or you are not a member.");

        if (member.Role != DriveRole.Owner)
            throw new ForbiddenError("Only the drive owner can delete a drive.");

        // Get all file storage IDs for bulk deletion from external storage
        var storageFileIds = await db.DriveFiles
            .IgnoreQueryFilters()
            .Where(f => f.DriveId == driveId)
            .Select(f => f.StorageFileId)
            .ToListAsync();

        if (storageFileIds.Count > 0)
            await storage.BulkDeleteAsync(storageFileIds.ToArray());

        // Remove all related DB records (cascade will handle members, files, folders, invites)
        var drive = await db.Drives.FindAsync(driveId)
            ?? throw new NotFoundError(ErrorMessages.DriveNotFound);

        // Explicitly remove files and folders with query filters ignored
        var files = await db.DriveFiles
            .IgnoreQueryFilters()
            .Where(f => f.DriveId == driveId)
            .ToListAsync();
        db.DriveFiles.RemoveRange(files);

        var folders = await db.DriveFolders
            .IgnoreQueryFilters()
            .Where(f => f.DriveId == driveId)
            .ToListAsync();

        // Clear the RootFolderId FK before deleting folders
        drive.RootFolderId = null;
        await db.SaveChangesAsync();

        db.DriveFolders.RemoveRange(folders);
        await db.SaveChangesAsync();

        // Remove invites, members, then the drive
        var invites = await db.DriveInvites
            .Where(i => i.DriveId == driveId)
            .ToListAsync();
        db.DriveInvites.RemoveRange(invites);

        var members = await db.DriveMembers
            .Where(m => m.DriveId == driveId)
            .ToListAsync();
        db.DriveMembers.RemoveRange(members);

        db.Drives.Remove(drive);
        await db.SaveChangesAsync();
    }
}
