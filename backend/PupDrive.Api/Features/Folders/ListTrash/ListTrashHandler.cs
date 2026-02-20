using ErrorHound.BuiltIn;
using Microsoft.EntityFrameworkCore;
using PupDrive.Features.Folders.Models;
using PupDrive.Features.Shared.Constants;
using PupDrive.Features.Shared.Extensions;
using PupDrive.Infrastructure.Data;
using SuccessHound.AspNetExtensions;
using SuccessHound.Pagination.Helpers;

namespace PupDrive.Features.Folders.ListTrash;

public static class ListTrashHandler
{
    public static async Task<IResult> ExecuteAsync(
        Guid driveId,
        AppDbContext db,
        HttpContext context,
        int page = 1,
        int pageSize = 50)
    {
        var userId = context.GetCurrentUserId();
        (page, pageSize) = PaginationHelpers.Normalize(page, pageSize);

        var member = await db.DriveMembers
            .FirstOrDefaultAsync(m => m.DriveId == driveId && m.UserId == userId);

        if (member is null)
            throw new ForbiddenError(ErrorMessages.NotDriveMember);

        var driveName = await db.Drives
            .Where(d => d.Id == driveId)
            .Select(d => d.Name)
            .FirstOrDefaultAsync() ?? "";

        // Get trashed folders (only top-level trashed — those whose parent is NOT deleted)
        var trashedFolders = await db.DriveFolders
            .IgnoreQueryFilters()
            .Where(f => f.DriveId == driveId && f.IsDeleted)
            .Where(f => !f.ParentFolderId.HasValue ||
                !db.DriveFolders.IgnoreQueryFilters()
                    .Any(p => p.Id == f.ParentFolderId && p.IsDeleted))
            .Select(f => new TrashItemResponse(
                f.Id, f.Name, "folder", null, null,
                f.ParentFolderId, f.DeletedAt, f.CreatedAt,
                driveId, driveName,
                f.DeletedByUserId != null
                    ? db.Users
                        .Where(u => u.Id == f.DeletedByUserId)
                        .Select(u => u.FirstName != null || u.LastName != null
                            ? ((u.FirstName ?? "") + " " + (u.LastName ?? "")).Trim()
                            : u.Email)
                        .FirstOrDefault() ?? ""
                    : "",
                db.DriveFolders.IgnoreQueryFilters()
                    .Count(sub => sub.ParentFolderId == f.Id && sub.DriveId == driveId)
                    + db.DriveFiles.IgnoreQueryFilters()
                    .Count(file => file.FolderId == f.Id && file.DriveId == driveId)))
            .ToListAsync();

        // Get trashed files (only top-level trashed — those whose folder is NOT deleted)
        var trashedFiles = await db.DriveFiles
            .IgnoreQueryFilters()
            .Where(f => f.DriveId == driveId && f.IsDeleted)
            .Where(f => !db.DriveFolders.IgnoreQueryFilters()
                .Any(p => p.Id == f.FolderId && p.IsDeleted))
            .Select(f => new TrashItemResponse(
                f.Id, f.Name, "file", f.SizeInBytes, f.MimeType,
                f.FolderId, f.DeletedAt, f.CreatedAt,
                driveId, driveName,
                f.DeletedByUserId != null
                    ? db.Users
                        .Where(u => u.Id == f.DeletedByUserId)
                        .Select(u => u.FirstName != null || u.LastName != null
                            ? ((u.FirstName ?? "") + " " + (u.LastName ?? "")).Trim()
                            : u.Email)
                        .FirstOrDefault() ?? ""
                    : "",
                0))
            .ToListAsync();

        // Manual pagination since we combine two DB queries in memory
        var allItems = trashedFolders
            .Concat(trashedFiles)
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
