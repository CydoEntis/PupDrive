using ErrorHound.BuiltIn;
using Microsoft.EntityFrameworkCore;
using PupDrive.Domain.Entities;
using PupDrive.Features.Shared.Constants;
using PupDrive.Features.Shared.Extensions;
using PupDrive.Infrastructure.Data;
using StashPup.Core.Interfaces;

namespace PupDrive.Features.Folders.PermanentDeleteFolder;

public static class PermanentDeleteFolderHandler
{
    public static async Task ExecuteAsync(
        Guid driveId,
        Guid folderId,
        AppDbContext db,
        HttpContext context,
        IFileStorage fileStorage)
    {
        var userId = context.GetCurrentUserId();

        var member = await db.DriveMembers
            .FirstOrDefaultAsync(m => m.DriveId == driveId && m.UserId == userId);

        if (member is null)
            throw new ForbiddenError(ErrorMessages.NotDriveMember);

        if (member.Role != DriveRole.Owner && member.Role != DriveRole.Manager)
            throw new ForbiddenError(ErrorMessages.OwnersAndManagersOnly);

        var folder = await db.DriveFolders
            .IgnoreQueryFilters()
            .FirstOrDefaultAsync(f => f.Id == folderId && f.DriveId == driveId);

        if (folder is null)
            throw new NotFoundError(ErrorMessages.FolderNotFound);

        if (folder.IsRoot)
            throw new BadRequestError(ErrorMessages.CannotDeleteRootFolder);

        // Collect all storage file IDs for bulk deletion
        var storageFileIds = new List<Guid>();
        await CollectStorageFileIdsAsync(folderId, driveId, db, storageFileIds);

        // Delete files from storage
        if (storageFileIds.Count > 0)
        {
            await fileStorage.BulkDeleteAsync(storageFileIds);
        }

        // Delete all files and folders from DB recursively
        await PermanentDeleteRecursivelyAsync(folderId, driveId, db);

        // Delete the folder itself
        db.DriveFolders.Remove(folder);

        await db.SaveChangesAsync();
    }

    private static async Task CollectStorageFileIdsAsync(
        Guid folderId, Guid driveId, AppDbContext db, List<Guid> storageFileIds)
    {
        var fileIds = await db.DriveFiles
            .IgnoreQueryFilters()
            .Where(f => f.FolderId == folderId && f.DriveId == driveId)
            .Select(f => f.StorageFileId)
            .ToListAsync();

        storageFileIds.AddRange(fileIds);

        var childFolderIds = await db.DriveFolders
            .IgnoreQueryFilters()
            .Where(f => f.ParentFolderId == folderId && f.DriveId == driveId)
            .Select(f => f.Id)
            .ToListAsync();

        foreach (var childId in childFolderIds)
        {
            await CollectStorageFileIdsAsync(childId, driveId, db, storageFileIds);
        }
    }

    private static async Task PermanentDeleteRecursivelyAsync(
        Guid folderId, Guid driveId, AppDbContext db)
    {
        // Get child folders first
        var childFolderIds = await db.DriveFolders
            .IgnoreQueryFilters()
            .Where(f => f.ParentFolderId == folderId && f.DriveId == driveId)
            .Select(f => f.Id)
            .ToListAsync();

        foreach (var childId in childFolderIds)
        {
            await PermanentDeleteRecursivelyAsync(childId, driveId, db);

            var childFolder = await db.DriveFolders
                .IgnoreQueryFilters()
                .FirstAsync(f => f.Id == childId);
            db.DriveFolders.Remove(childFolder);
        }

        // Delete all files in this folder
        var files = await db.DriveFiles
            .IgnoreQueryFilters()
            .Where(f => f.FolderId == folderId && f.DriveId == driveId)
            .ToListAsync();

        db.DriveFiles.RemoveRange(files);
    }
}
