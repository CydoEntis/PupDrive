using ErrorHound.BuiltIn;
using Microsoft.EntityFrameworkCore;
using PupDrive.Features.Folders.Models;
using PupDrive.Features.Shared.Constants;
using PupDrive.Features.Shared.Extensions;
using PupDrive.Infrastructure.Data;

namespace PupDrive.Features.Folders.GetFolderContents;

public static class GetFolderContentsHandler
{
    public static async Task<FolderContentsResponse> ExecuteAsync(
        Guid driveId,
        Guid? parentFolderId,
        AppDbContext db,
        HttpContext context,
        string? searchTerm = null,
        string sortBy = "name",
        bool ascending = true,
        int page = 1,
        int pageSize = 50)
    {
        var userId = context.GetCurrentUserId();

        var member = await db.DriveMembers
            .FirstOrDefaultAsync(m => m.DriveId == driveId && m.UserId == userId);

        if (member is null)
            throw new ForbiddenError(ErrorMessages.NotDriveMember);

        // Resolve the target folder
        var folder = parentFolderId.HasValue
            ? await db.DriveFolders.FirstOrDefaultAsync(f => f.Id == parentFolderId.Value && f.DriveId == driveId)
            : await db.DriveFolders.FirstOrDefaultAsync(f => f.DriveId == driveId && f.IsRoot);

        if (folder is null)
            throw new NotFoundError(ErrorMessages.FolderNotFound);

        // Build folders query
        var foldersQuery = db.DriveFolders
            .Where(f => f.ParentFolderId == folder.Id && f.DriveId == driveId);

        if (!string.IsNullOrWhiteSpace(searchTerm))
        {
            var term = searchTerm.ToLower();
            foldersQuery = foldersQuery.Where(f => f.Name.ToLower().Contains(term));
        }

        foldersQuery = (sortBy.ToLower(), ascending) switch
        {
            ("name", true) => foldersQuery.OrderBy(f => f.Name),
            ("name", false) => foldersQuery.OrderByDescending(f => f.Name),
            ("createdat", true) => foldersQuery.OrderBy(f => f.CreatedAt),
            ("createdat", false) => foldersQuery.OrderByDescending(f => f.CreatedAt),
            _ => foldersQuery.OrderBy(f => f.Name)
        };

        var totalFolders = await foldersQuery.CountAsync();

        var folders = await foldersQuery
            .Skip((page - 1) * pageSize)
            .Take(pageSize)
            .Select(f => new FolderResponse(
                f.Id, f.Name, f.Color, f.IsRoot, f.ParentFolderId,
                f.DriveId, f.CreatedByUserId, f.CreatedAt,
                db.DriveFolders.Count(sub => sub.ParentFolderId == f.Id && sub.DriveId == driveId)
                + db.DriveFiles.Count(file => file.FolderId == f.Id && file.DriveId == driveId)))
            .ToListAsync();

        // Build files query
        var filesQuery = db.DriveFiles
            .Where(f => f.FolderId == folder.Id && f.DriveId == driveId);

        if (!string.IsNullOrWhiteSpace(searchTerm))
        {
            var term = searchTerm.ToLower();
            filesQuery = filesQuery.Where(f => f.Name.ToLower().Contains(term));
        }

        filesQuery = (sortBy.ToLower(), ascending) switch
        {
            ("name", true) => filesQuery.OrderBy(f => f.Name),
            ("name", false) => filesQuery.OrderByDescending(f => f.Name),
            ("createdat", true) => filesQuery.OrderBy(f => f.CreatedAt),
            ("createdat", false) => filesQuery.OrderByDescending(f => f.CreatedAt),
            ("size", true) => filesQuery.OrderBy(f => f.SizeInBytes),
            ("size", false) => filesQuery.OrderByDescending(f => f.SizeInBytes),
            ("type", true) => filesQuery.OrderBy(f => f.MimeType),
            ("type", false) => filesQuery.OrderByDescending(f => f.MimeType),
            _ => filesQuery.OrderBy(f => f.Name)
        };

        var totalFiles = await filesQuery.CountAsync();

        var files = await filesQuery
            .Skip((page - 1) * pageSize)
            .Take(pageSize)
            .Select(f => new FileItemResponse(
                f.Id, f.Name, f.SizeInBytes, f.MimeType, f.StorageFileId,
                f.FolderId, f.UploaderId,
                db.Users.Where(u => u.Id == f.UploaderId)
                    .Select(u => u.FirstName != null || u.LastName != null
                        ? ((u.FirstName ?? "") + " " + (u.LastName ?? "")).Trim()
                        : u.Email)
                    .FirstOrDefault() ?? "",
                f.CreatedAt))
            .ToListAsync();

        // Build breadcrumbs
        var breadcrumbs = await BuildBreadcrumbsAsync(folder.Id, db, driveId);

        return new FolderContentsResponse(
            folders, files, breadcrumbs,
            folder.Name, folder.ParentFolderId,
            totalFolders, totalFiles
        );
    }

    private static async Task<List<BreadcrumbItem>> BuildBreadcrumbsAsync(
        Guid folderId, AppDbContext db, Guid driveId)
    {
        var breadcrumbs = new List<BreadcrumbItem>();
        var currentId = (Guid?)folderId;

        while (currentId.HasValue)
        {
            var current = await db.DriveFolders
                .Where(f => f.Id == currentId.Value && f.DriveId == driveId)
                .Select(f => new { f.Id, f.Name, f.ParentFolderId })
                .FirstOrDefaultAsync();

            if (current is null) break;

            breadcrumbs.Insert(0, new BreadcrumbItem(current.Id, current.Name));
            currentId = current.ParentFolderId;
        }

        return breadcrumbs;
    }
}
