using ErrorHound.BuiltIn;
using Microsoft.EntityFrameworkCore;
using PupDrive.Features.Folders.Models;
using PupDrive.Features.Shared.Constants;
using PupDrive.Features.Shared.Extensions;
using PupDrive.Infrastructure.Data;

namespace PupDrive.Features.Folders.MoveFolder;

public static class MoveFolderHandler
{
    public static async Task<FolderResponse> ExecuteAsync(
        Guid driveId,
        Guid folderId,
        MoveFolderRequest request,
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
            throw new BadRequestError(ErrorMessages.CannotMoveRootFolder);

        var targetFolder = await db.DriveFolders
            .FirstOrDefaultAsync(f => f.Id == request.TargetParentFolderId && f.DriveId == driveId);

        if (targetFolder is null)
            throw new NotFoundError("Target folder not found");

        if (folder.ParentFolderId == request.TargetParentFolderId)
            throw new BadRequestError("Folder is already in the target location");

        // Circular move prevention: walk up target's ancestry
        await EnsureNoCircularMoveAsync(folderId, request.TargetParentFolderId, driveId, db);

        // Check for name conflict in target
        var duplicate = await db.DriveFolders
            .AnyAsync(f => f.ParentFolderId == request.TargetParentFolderId
                && f.Name == folder.Name
                && f.DriveId == driveId
                && f.Id != folderId);

        if (duplicate)
            throw new ConflictError("A folder with this name already exists in the target location");

        folder.ParentFolderId = request.TargetParentFolderId;
        await db.SaveChangesAsync();

        return new FolderResponse(
            folder.Id, folder.Name, folder.Color, folder.IsRoot,
            folder.ParentFolderId, folder.DriveId, folder.CreatedByUserId, folder.CreatedAt, 0
        );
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
