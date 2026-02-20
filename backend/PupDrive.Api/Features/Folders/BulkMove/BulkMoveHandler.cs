using ErrorHound.BuiltIn;
using Microsoft.EntityFrameworkCore;
using PupDrive.Features.Shared.Constants;
using PupDrive.Features.Shared.Extensions;
using PupDrive.Infrastructure.Data;

namespace PupDrive.Features.Folders.BulkMove;

public static class BulkMoveHandler
{
    public static async Task ExecuteAsync(
        Guid driveId,
        BulkMoveRequest request,
        AppDbContext db,
        HttpContext context)
    {
        var userId = context.GetCurrentUserId();

        var member = await db.DriveMembers
            .FirstOrDefaultAsync(m => m.DriveId == driveId && m.UserId == userId);

        if (member is null)
            throw new ForbiddenError(ErrorMessages.NotDriveMember);

        // Verify target folder exists
        var targetFolder = await db.DriveFolders
            .FirstOrDefaultAsync(f => f.Id == request.TargetFolderId && f.DriveId == driveId);

        if (targetFolder is null)
            throw new NotFoundError("Target folder not found");

        // Move folders
        if (request.FolderIds is { Count: > 0 })
        {
            foreach (var folderId in request.FolderIds)
            {
                var folder = await db.DriveFolders
                    .FirstOrDefaultAsync(f => f.Id == folderId && f.DriveId == driveId);

                if (folder is null)
                    throw new NotFoundError($"Folder {folderId} not found");

                if (folder.IsRoot)
                    throw new BadRequestError(ErrorMessages.CannotMoveRootFolder);

                // Circular move prevention
                await EnsureNoCircularMoveAsync(folderId, request.TargetFolderId, driveId, db);

                folder.ParentFolderId = request.TargetFolderId;
            }
        }

        // Move files
        if (request.FileIds is { Count: > 0 })
        {
            var files = await db.DriveFiles
                .Where(f => request.FileIds.Contains(f.Id) && f.DriveId == driveId)
                .ToListAsync();

            if (files.Count != request.FileIds.Count)
                throw new NotFoundError("One or more files not found");

            foreach (var file in files)
            {
                file.FolderId = request.TargetFolderId;
            }
        }

        await db.SaveChangesAsync();
    }

    private static async Task EnsureNoCircularMoveAsync(
        Guid sourceFolderId, Guid targetFolderId, Guid driveId, AppDbContext db)
    {
        var currentId = (Guid?)targetFolderId;

        while (currentId.HasValue)
        {
            if (currentId.Value == sourceFolderId)
                throw new ConflictError("Cannot move a folder into its own descendant");

            var parent = await db.DriveFolders
                .Where(f => f.Id == currentId.Value && f.DriveId == driveId)
                .Select(f => f.ParentFolderId)
                .FirstOrDefaultAsync();

            currentId = parent;
        }
    }
}
