using ErrorHound.BuiltIn;
using Microsoft.EntityFrameworkCore;
using PupDrive.Domain.Entities;
using PupDrive.Features.Folders.Models;
using PupDrive.Features.Shared.Constants;
using PupDrive.Features.Shared.Extensions;
using PupDrive.Infrastructure.Data;

namespace PupDrive.Features.Folders.CreateFolder;

public static class CreateFolderHandler
{
    public static async Task<FolderResponse> ExecuteAsync(
        Guid driveId,
        CreateFolderRequest request,
        AppDbContext db,
        HttpContext context)
    {
        var userId = context.GetCurrentUserId();

        var member = await db.DriveMembers
            .FirstOrDefaultAsync(m => m.DriveId == driveId && m.UserId == userId);

        if (member is null)
            throw new ForbiddenError(ErrorMessages.NotDriveMember);

        if (string.IsNullOrWhiteSpace(request.Name))
            throw new BadRequestError("Folder name is required");

        if (request.Name.Length > 200)
            throw new BadRequestError(ErrorMessages.FolderNameTooLong);

        if (request.Name.IndexOfAny(DomainDefaults.InvalidNameChars) >= 0)
            throw new BadRequestError(ErrorMessages.FolderNameInvalidChars);

        Guid parentFolderId;

        if (request.ParentFolderId.HasValue)
        {
            var parentFolder = await db.DriveFolders
                .FirstOrDefaultAsync(f => f.Id == request.ParentFolderId.Value && f.DriveId == driveId);

            if (parentFolder is null)
                throw new NotFoundError("Parent folder not found");

            parentFolderId = parentFolder.Id;
        }
        else
        {
            var rootFolder = await db.DriveFolders
                .FirstOrDefaultAsync(f => f.DriveId == driveId && f.IsRoot);

            if (rootFolder is null)
                throw new NotFoundError("Root folder not found for this drive");

            parentFolderId = rootFolder.Id;
        }

        var duplicate = await db.DriveFolders
            .AnyAsync(f => f.ParentFolderId == parentFolderId && f.Name == request.Name && f.DriveId == driveId);

        if (duplicate)
            throw new ConflictError("A folder with this name already exists in the target location");

        var folder = new DriveFolder
        {
            Name = request.Name.Trim(),
            Color = request.Color?.Trim() ?? DomainDefaults.DefaultColor,
            IsRoot = false,
            ParentFolderId = parentFolderId,
            DriveId = driveId,
            CreatedByUserId = userId
        };

        db.DriveFolders.Add(folder);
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
