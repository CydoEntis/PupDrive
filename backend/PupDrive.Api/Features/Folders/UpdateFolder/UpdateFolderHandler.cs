using ErrorHound.BuiltIn;
using Microsoft.EntityFrameworkCore;
using PupDrive.Features.Folders.Models;
using PupDrive.Features.Shared.Constants;
using PupDrive.Features.Shared.Extensions;
using PupDrive.Infrastructure.Data;

namespace PupDrive.Features.Folders.UpdateFolder;

public static class UpdateFolderHandler
{
    public static async Task<FolderResponse> ExecuteAsync(
        Guid driveId,
        Guid folderId,
        UpdateFolderRequest request,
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

        if (request.Name is not null)
        {
            if (folder.IsRoot)
                throw new BadRequestError("Cannot rename the root folder");

            if (string.IsNullOrWhiteSpace(request.Name))
                throw new BadRequestError("Folder name cannot be empty");

            if (request.Name.Length > 200)
                throw new BadRequestError(ErrorMessages.FolderNameTooLong);

            if (request.Name.IndexOfAny(DomainDefaults.InvalidNameChars) >= 0)
                throw new BadRequestError(ErrorMessages.FolderNameInvalidChars);

            var duplicate = await db.DriveFolders
                .AnyAsync(f => f.ParentFolderId == folder.ParentFolderId
                    && f.Name == request.Name
                    && f.DriveId == driveId
                    && f.Id != folderId);

            if (duplicate)
                throw new ConflictError("A folder with this name already exists in the same location");

            folder.Name = request.Name.Trim();
        }

        if (request.Color is not null)
            folder.Color = request.Color.Trim();

        await db.SaveChangesAsync();

        return new FolderResponse(
            folder.Id,
            folder.Name,
            folder.Color,
            folder.IsRoot,
            folder.ParentFolderId,
            folder.DriveId,
            folder.CreatedByUserId,
            folder.CreatedAt,
            0
        );
    }
}
