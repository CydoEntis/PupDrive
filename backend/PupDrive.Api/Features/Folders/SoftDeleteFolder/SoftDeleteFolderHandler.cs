using ErrorHound.BuiltIn;
using Microsoft.EntityFrameworkCore;
using PupDrive.Domain.Entities;
using PupDrive.Features.Shared.Constants;
using PupDrive.Features.Shared.Extensions;
using PupDrive.Infrastructure.Data;

namespace PupDrive.Features.Folders.SoftDeleteFolder;

public static class SoftDeleteFolderHandler
{
    public static async Task ExecuteAsync(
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
            .FirstOrDefaultAsync(f => f.Id == folderId && f.DriveId == driveId);

        if (folder is null)
            throw new NotFoundError(ErrorMessages.FolderNotFound);

        if (folder.IsRoot)
            throw new BadRequestError(ErrorMessages.CannotDeleteRootFolder);

        // Members can only delete their own folders; Owner/Manager can delete any
        if (member.Role == DriveRole.Member && folder.CreatedByUserId != userId)
            throw new ForbiddenError("You can only delete folders you created");

        var now = DateTime.UtcNow;
        await SoftDeleteRecursivelyAsync(folderId, driveId, now, userId, db);

        await db.SaveChangesAsync();
    }

    private static async Task SoftDeleteRecursivelyAsync(
        Guid folderId, Guid driveId, DateTime deletedAt, string deletedByUserId, AppDbContext db)
    {
        // Soft delete the folder itself
        var folder = await db.DriveFolders
            .FirstOrDefaultAsync(f => f.Id == folderId && f.DriveId == driveId);

        if (folder is null) return;

        folder.IsDeleted = true;
        folder.DeletedAt = deletedAt;
        folder.DeletedByUserId = deletedByUserId;

        // Soft delete all files in this folder
        var files = await db.DriveFiles
            .Where(f => f.FolderId == folderId && f.DriveId == driveId)
            .ToListAsync();

        foreach (var file in files)
        {
            file.IsDeleted = true;
            file.DeletedAt = deletedAt;
            file.DeletedByUserId = deletedByUserId;
        }

        // Recurse into child folders
        var childFolders = await db.DriveFolders
            .Where(f => f.ParentFolderId == folderId && f.DriveId == driveId)
            .Select(f => f.Id)
            .ToListAsync();

        foreach (var childId in childFolders)
        {
            await SoftDeleteRecursivelyAsync(childId, driveId, deletedAt, deletedByUserId, db);
        }
    }
}
