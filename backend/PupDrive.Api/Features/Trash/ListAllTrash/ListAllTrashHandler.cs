using Microsoft.EntityFrameworkCore;
using PupDrive.Features.Folders.Models;
using PupDrive.Features.Shared.Extensions;
using PupDrive.Infrastructure.Data;
using SuccessHound.AspNetExtensions;
using SuccessHound.Pagination.Helpers;

namespace PupDrive.Features.Trash.ListAllTrash;

public static class ListAllTrashHandler
{
    public static async Task<IResult> ExecuteAsync(
        AppDbContext db,
        HttpContext context,
        int page = 1,
        int pageSize = 50,
        Guid? driveId = null,
        string? searchTerm = null)
    {
        var userId = context.GetCurrentUserId();
        (page, pageSize) = PaginationHelpers.Normalize(page, pageSize);

        // Get all drive IDs the user is a member of
        var memberDriveIds = await db.DriveMembers
            .Where(m => m.UserId == userId)
            .Select(m => m.DriveId)
            .ToListAsync();

        if (memberDriveIds.Count == 0)
            return new List<TrashItemResponse>().WithMeta(new
            {
                page, pageSize, totalCount = 0, totalPages = 0
            }, context);

        // Filter to specific drive if requested
        var targetDriveIds = driveId.HasValue && memberDriveIds.Contains(driveId.Value)
            ? new List<Guid> { driveId.Value }
            : memberDriveIds;

        // Build a lookup for drive names
        var driveNames = await db.Drives
            .Where(d => targetDriveIds.Contains(d.Id))
            .Select(d => new { d.Id, d.Name })
            .ToDictionaryAsync(d => d.Id, d => d.Name);

        // Get trashed folders (top-level only)
        var folderQuery = db.DriveFolders
            .IgnoreQueryFilters()
            .Where(f => targetDriveIds.Contains(f.DriveId) && f.IsDeleted)
            .Where(f => !f.ParentFolderId.HasValue ||
                !db.DriveFolders.IgnoreQueryFilters()
                    .Any(p => p.Id == f.ParentFolderId && p.IsDeleted));

        if (!string.IsNullOrWhiteSpace(searchTerm))
            folderQuery = folderQuery.Where(f => EF.Functions.ILike(f.Name, $"%{searchTerm}%"));

        var trashedFolders = await folderQuery
            .Select(f => new
            {
                f.Id,
                f.Name,
                f.ParentFolderId,
                f.DeletedAt,
                f.CreatedAt,
                f.DriveId,
                DeletedByName = f.DeletedByUserId != null
                    ? db.Users
                        .Where(u => u.Id == f.DeletedByUserId)
                        .Select(u => u.FirstName != null || u.LastName != null
                            ? ((u.FirstName ?? "") + " " + (u.LastName ?? "")).Trim()
                            : u.Email)
                        .FirstOrDefault() ?? ""
                    : "",
                ItemCount = db.DriveFolders.IgnoreQueryFilters()
                    .Count(sub => sub.ParentFolderId == f.Id && sub.DriveId == f.DriveId)
                    + db.DriveFiles.IgnoreQueryFilters()
                    .Count(file => file.FolderId == f.Id && file.DriveId == f.DriveId)
            })
            .ToListAsync();

        // Get trashed files (top-level only)
        var fileQuery = db.DriveFiles
            .IgnoreQueryFilters()
            .Where(f => targetDriveIds.Contains(f.DriveId) && f.IsDeleted)
            .Where(f => !db.DriveFolders.IgnoreQueryFilters()
                .Any(p => p.Id == f.FolderId && p.IsDeleted));

        if (!string.IsNullOrWhiteSpace(searchTerm))
            fileQuery = fileQuery.Where(f => EF.Functions.ILike(f.Name, $"%{searchTerm}%"));

        var trashedFiles = await fileQuery
            .Select(f => new
            {
                f.Id,
                f.Name,
                f.SizeInBytes,
                f.MimeType,
                f.FolderId,
                f.DeletedAt,
                f.CreatedAt,
                f.DriveId,
                DeletedByName = f.DeletedByUserId != null
                    ? db.Users
                        .Where(u => u.Id == f.DeletedByUserId)
                        .Select(u => u.FirstName != null || u.LastName != null
                            ? ((u.FirstName ?? "") + " " + (u.LastName ?? "")).Trim()
                            : u.Email)
                        .FirstOrDefault() ?? ""
                    : ""
            })
            .ToListAsync();

        // Combine and paginate in memory
        var allItems = trashedFolders
            .Select(f => new TrashItemResponse(
                f.Id, f.Name, "folder", null, null,
                f.ParentFolderId, f.DeletedAt, f.CreatedAt,
                f.DriveId, driveNames.GetValueOrDefault(f.DriveId, ""),
                f.DeletedByName, f.ItemCount))
            .Concat(trashedFiles.Select(f => new TrashItemResponse(
                f.Id, f.Name, "file", f.SizeInBytes, f.MimeType,
                f.FolderId, f.DeletedAt, f.CreatedAt,
                f.DriveId, driveNames.GetValueOrDefault(f.DriveId, ""),
                f.DeletedByName, 0)))
            .OrderByDescending(i => i.DeletedAt)
            .ToList();

        var totalCount = allItems.Count;
        var totalPages = (int)Math.Ceiling((double)totalCount / pageSize);
        var pagedItems = allItems
            .Skip((page - 1) * pageSize)
            .Take(pageSize)
            .ToList();

        return pagedItems.WithMeta(new
        {
            page,
            pageSize,
            totalCount,
            totalPages
        }, context);
    }
}
