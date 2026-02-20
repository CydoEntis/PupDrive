using Microsoft.EntityFrameworkCore;
using PupDrive.Features.Drives.Models;
using PupDrive.Features.Shared.Extensions;
using PupDrive.Infrastructure.Data;
using SuccessHound.Pagination.Extensions;
using SuccessHound.Pagination.Helpers;

namespace PupDrive.Features.Drives.ListDrives;

public static class ListDrivesHandler
{
    public static async Task<object> ExecuteAsync(
        AppDbContext db,
        HttpContext context,
        int page = 1,
        int pageSize = 10,
        string? searchTerm = null,
        string sortBy = "name",
        bool ascending = true)
    {
        var userId = context.GetCurrentUserId();
        (page, pageSize) = PaginationHelpers.Normalize(page, pageSize);

        var query = db.DriveMembers
            .Where(dm => dm.UserId == userId)
            .Include(dm => dm.Drive)
                .ThenInclude(d => d.Owner)
            .Include(dm => dm.Drive)
                .ThenInclude(d => d.Members)
            .Select(dm => new
            {
                dm.Drive,
                dm.Role,
                OwnerName = dm.Drive.Owner.FirstName != null || dm.Drive.Owner.LastName != null
                    ? ((dm.Drive.Owner.FirstName ?? "") + " " + (dm.Drive.Owner.LastName ?? "")).Trim()
                    : dm.Drive.Owner.Email,
                MemberCount = dm.Drive.Members.Count,
                FileCount = db.DriveFiles
                    .Where(f => f.DriveId == dm.DriveId)
                    .Count(),
                UsedStorageBytes = db.DriveFiles
                    .Where(f => f.DriveId == dm.DriveId)
                    .Sum(f => f.SizeInBytes)
            });

        if (!string.IsNullOrWhiteSpace(searchTerm))
        {
            var term = searchTerm.ToLower();
            query = query.Where(x => x.Drive.Name.ToLower().Contains(term));
        }

        var orderedQuery = (sortBy.ToLower(), ascending) switch
        {
            ("name", true) => query.OrderBy(x => x.Drive.Name),
            ("name", false) => query.OrderByDescending(x => x.Drive.Name),
            ("createdat", true) => query.OrderBy(x => x.Drive.CreatedAt),
            ("createdat", false) => query.OrderByDescending(x => x.Drive.CreatedAt),
            ("storageused", true) => query.OrderBy(x => x.UsedStorageBytes),
            ("storageused", false) => query.OrderByDescending(x => x.UsedStorageBytes),
            _ => query.OrderBy(x => x.Drive.Name)
        };

        var projected = orderedQuery.Select(x => new DriveResponse(
            x.Drive.Id,
            x.Drive.Name,
            x.Drive.Color,
            x.Drive.AllocatedStorageBytes,
            x.UsedStorageBytes,
            x.Drive.AllocatedStorageBytes - x.UsedStorageBytes,
            x.Drive.OwnerId,
            x.OwnerName,
            x.Drive.RootFolderId,
            x.MemberCount,
            x.FileCount,
            x.Role.ToString(),
            x.Drive.CreatedAt,
            x.Drive.UpdatedAt));

        return await projected.ToPagedResultAsync(page, pageSize, context);
    }
}
