using Microsoft.EntityFrameworkCore;
using PupDrive.Features.Drives.Models;
using PupDrive.Features.Shared.Extensions;
using PupDrive.Infrastructure.Data;

namespace PupDrive.Features.Drives.RecentDrives;

public static class RecentDrivesHandler
{
    public static async Task<List<DriveResponse>> ExecuteAsync(
        AppDbContext db,
        HttpContext context)
    {
        var userId = context.GetCurrentUserId();

        var recentDrives = await db.DriveMembers
            .Where(dm => dm.UserId == userId && dm.LastAccessedAt != null)
            .OrderByDescending(dm => dm.LastAccessedAt)
            .Take(5)
            .Select(dm => new DriveResponse(
                dm.Drive.Id,
                dm.Drive.Name,
                dm.Drive.Color,
                dm.Drive.AllocatedStorageBytes,
                db.DriveFiles
                    .Where(f => f.DriveId == dm.DriveId)
                    .Sum(f => f.SizeInBytes),
                dm.Drive.AllocatedStorageBytes - db.DriveFiles
                    .Where(f => f.DriveId == dm.DriveId)
                    .Sum(f => f.SizeInBytes),
                dm.Drive.OwnerId,
                dm.Drive.Owner.FirstName != null || dm.Drive.Owner.LastName != null
                    ? ((dm.Drive.Owner.FirstName ?? "") + " " + (dm.Drive.Owner.LastName ?? "")).Trim()
                    : dm.Drive.Owner.Email,
                dm.Drive.RootFolderId,
                dm.Drive.Members.Count,
                db.DriveFiles
                    .Where(f => f.DriveId == dm.DriveId)
                    .Count(),
                dm.Role.ToString(),
                dm.Drive.CreatedAt,
                dm.Drive.UpdatedAt))
            .ToListAsync();

        return recentDrives;
    }
}
