using ErrorHound.BuiltIn;
using Microsoft.EntityFrameworkCore;
using PupDrive.Domain.Entities;
using PupDrive.Features.Shared.Constants;
using PupDrive.Features.Shared.Extensions;
using PupDrive.Infrastructure.Data;

namespace PupDrive.Features.Folders.BulkSoftDelete;

public static class BulkSoftDeleteHandler
{
    public static async Task ExecuteAsync(
        Guid driveId,
        BulkSoftDeleteRequest request,
        AppDbContext db,
        HttpContext context)
    {
        var userId = context.GetCurrentUserId();

        var member = await db.DriveMembers
            .FirstOrDefaultAsync(m => m.DriveId == driveId && m.UserId == userId);

        if (member is null)
            throw new ForbiddenError(ErrorMessages.NotDriveMember);

        var now = DateTime.UtcNow;

        // Soft delete folders
        if (request.FolderIds is { Count: > 0 })
        {
            foreach (var folderId in request.FolderIds)
            {
                var folder = await db.DriveFolders
                    .FirstOrDefaultAsync(f => f.Id == folderId && f.DriveId == driveId);

                if (folder is null)
                    throw new NotFoundError($"Folder {folderId} not found");

                if (folder.IsRoot)
                    throw new BadRequestError(ErrorMessages.CannotDeleteRootFolder);

                if (member.Role == DriveRole.Member && folder.CreatedByUserId != userId)
                    throw new ForbiddenError("You can only delete folders you created");

                await SoftDeleteFolderRecursivelyAsync(folderId, driveId, now, userId, db);
            }
        }

        // Soft delete files
        if (request.FileIds is { Count: > 0 })
        {
            var files = await db.DriveFiles
                .Where(f => request.FileIds.Contains(f.Id) && f.DriveId == driveId)
                .ToListAsync();

            if (files.Count != request.FileIds.Count)
                throw new NotFoundError("One or more files not found");

            foreach (var file in files)
            {
                if (member.Role == DriveRole.Member && file.UploaderId != userId)
                    throw new ForbiddenError("You can only delete files you uploaded");

                file.IsDeleted = true;
                file.DeletedAt = now;
                file.DeletedByUserId = userId;
            }
        }

        await db.SaveChangesAsync();
    }

    private static async Task SoftDeleteFolderRecursivelyAsync(
        Guid folderId, Guid driveId, DateTime deletedAt, string deletedByUserId, AppDbContext db)
    {
        var folder = await db.DriveFolders
            .FirstOrDefaultAsync(f => f.Id == folderId && f.DriveId == driveId);

        if (folder is null) return;

        folder.IsDeleted = true;
        folder.DeletedAt = deletedAt;
        folder.DeletedByUserId = deletedByUserId;

        var files = await db.DriveFiles
            .Where(f => f.FolderId == folderId && f.DriveId == driveId)
            .ToListAsync();

        foreach (var file in files)
        {
            file.IsDeleted = true;
            file.DeletedAt = deletedAt;
            file.DeletedByUserId = deletedByUserId;
        }

        var childFolderIds = await db.DriveFolders
            .Where(f => f.ParentFolderId == folderId && f.DriveId == driveId)
            .Select(f => f.Id)
            .ToListAsync();

        foreach (var childId in childFolderIds)
        {
            await SoftDeleteFolderRecursivelyAsync(childId, driveId, deletedAt, deletedByUserId, db);
        }
    }
}
