using ErrorHound.BuiltIn;
using Microsoft.EntityFrameworkCore;
using PupDrive.Features.Folders.Models;
using PupDrive.Features.Shared.Constants;
using PupDrive.Features.Shared.Extensions;
using PupDrive.Infrastructure.Data;

namespace PupDrive.Features.Folders.RestoreFolder;

public static class RestoreFolderHandler
{
    public static async Task<FolderResponse> ExecuteAsync(
        Guid driveId,
        Guid folderId,
        AppDbContext db,
        HttpContext context)
    {
        var userId = context.GetCurrentUserId();

        var member = await db.DriveMembers
            .FirstOrDefaultAsync(m => m.DriveId == driveId && m.UserId == userId);

        if (member is null)
            throw new ForbiddenError(ErrorMessages.NotDriveMember);

        var folder = await db.DriveFolders
            .IgnoreQueryFilters()
            .FirstOrDefaultAsync(f => f.Id == folderId && f.DriveId == driveId && f.IsDeleted);

        if (folder is null)
            throw new NotFoundError("Deleted folder not found");

        // Ensure parent folder exists and is not deleted
        if (folder.ParentFolderId.HasValue)
        {
            var parentExists = await db.DriveFolders
                .AnyAsync(f => f.Id == folder.ParentFolderId.Value && f.DriveId == driveId);

            if (!parentExists)
            {
                // If parent is also deleted, restore to root
                var rootFolder = await db.DriveFolders
                    .FirstOrDefaultAsync(f => f.DriveId == driveId && f.IsRoot);

                if (rootFolder is not null)
                    folder.ParentFolderId = rootFolder.Id;
            }
        }

        await RestoreRecursivelyAsync(folderId, driveId, db);

        await db.SaveChangesAsync();

        return new FolderResponse(
            folder.Id, folder.Name, folder.Color, folder.IsRoot,
            folder.ParentFolderId, folder.DriveId, folder.CreatedByUserId, folder.CreatedAt, 0
        );
    }

    private static async Task RestoreRecursivelyAsync(
        Guid folderId, Guid driveId, AppDbContext db)
    {
        var folder = await db.DriveFolders
            .IgnoreQueryFilters()
            .FirstOrDefaultAsync(f => f.Id == folderId && f.DriveId == driveId);

        if (folder is null) return;

        folder.IsDeleted = false;
        folder.DeletedAt = null;

        // Restore files in this folder
        var files = await db.DriveFiles
            .IgnoreQueryFilters()
            .Where(f => f.FolderId == folderId && f.DriveId == driveId && f.IsDeleted)
            .ToListAsync();

        foreach (var file in files)
        {
            file.IsDeleted = false;
            file.DeletedAt = null;
        }

        // Recurse into child folders
        var childFolderIds = await db.DriveFolders
            .IgnoreQueryFilters()
            .Where(f => f.ParentFolderId == folderId && f.DriveId == driveId && f.IsDeleted)
            .Select(f => f.Id)
            .ToListAsync();

        foreach (var childId in childFolderIds)
        {
            await RestoreRecursivelyAsync(childId, driveId, db);
        }
    }
}
