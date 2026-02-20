using ErrorHound.BuiltIn;
using Microsoft.EntityFrameworkCore;
using PupDrive.Domain.Entities;
using PupDrive.Features.Shared.Constants;
using PupDrive.Features.Shared.Extensions;
using PupDrive.Infrastructure.Data;
using StashPup.Core.Interfaces;

namespace PupDrive.Features.Folders.EmptyTrash;

public static class EmptyTrashHandler
{
    public static async Task ExecuteAsync(
        Guid driveId,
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

        // Get all trashed files for storage deletion
        var storageFileIds = await db.DriveFiles
            .IgnoreQueryFilters()
            .Where(f => f.DriveId == driveId && f.IsDeleted)
            .Select(f => f.StorageFileId)
            .ToListAsync();

        // Delete from storage
        if (storageFileIds.Count > 0)
        {
            await fileStorage.BulkDeleteAsync(storageFileIds);
        }

        // Remove trashed files from DB
        var trashedFiles = await db.DriveFiles
            .IgnoreQueryFilters()
            .Where(f => f.DriveId == driveId && f.IsDeleted)
            .ToListAsync();

        db.DriveFiles.RemoveRange(trashedFiles);

        // Remove trashed folders from DB (children first to avoid FK issues)
        // Load all trashed folders and sort by depth (deepest first)
        var trashedFolders = await db.DriveFolders
            .IgnoreQueryFilters()
            .Where(f => f.DriveId == driveId && f.IsDeleted)
            .ToListAsync();

        // Sort by depth: folders with no trashed children first won't work,
        // so we need to remove them in dependency order
        var folderIds = trashedFolders.Select(f => f.Id).ToHashSet();
        var sorted = new List<DriveFolder>();
        var visited = new HashSet<Guid>();

        void Visit(DriveFolder folder)
        {
            if (!visited.Add(folder.Id)) return;

            // Visit children first
            var children = trashedFolders
                .Where(f => f.ParentFolderId == folder.Id && folderIds.Contains(f.Id));

            foreach (var child in children)
                Visit(child);

            sorted.Add(folder);
        }

        foreach (var folder in trashedFolders)
            Visit(folder);

        // sorted is now in reverse dependency order (children before parents)
        db.DriveFolders.RemoveRange(sorted);

        await db.SaveChangesAsync();
    }
}
