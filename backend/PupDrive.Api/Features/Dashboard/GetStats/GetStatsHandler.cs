using Microsoft.EntityFrameworkCore;
using PupDrive.Features.Dashboard.Models;
using PupDrive.Features.Shared.Extensions;
using PupDrive.Infrastructure.Data;

namespace PupDrive.Features.Dashboard.GetStats;

public static class GetStatsHandler
{
    public static async Task<DashboardStatsResponse> ExecuteAsync(
        AppDbContext db,
        HttpContext context)
    {
        var userId = context.GetCurrentUserId();

        var user = await db.Users
            .Where(u => u.Id == userId)
            .Select(u => new { u.AccountStorageLimitBytes })
            .FirstAsync();

        var memberships = await db.DriveMembers
            .Where(dm => dm.UserId == userId)
            .Select(dm => new { dm.DriveId, dm.Drive.OwnerId })
            .ToListAsync();

        var driveIds = memberships.Select(m => m.DriveId).ToList();

        var totalFiles = driveIds.Count == 0 ? 0 : await db.DriveFiles
            .Where(f => driveIds.Contains(f.DriveId))
            .CountAsync();

        var totalStorageUsed = driveIds.Count == 0 ? 0 : await db.DriveFiles
            .Where(f => driveIds.Contains(f.DriveId))
            .SumAsync(f => f.SizeInBytes);

        var sharedDrives = memberships.Count(m => m.OwnerId != userId);

        var totalMembers = driveIds.Count == 0 ? 0 : await db.DriveMembers
            .Where(dm => driveIds.Contains(dm.DriveId) && dm.UserId != userId)
            .Select(dm => dm.UserId)
            .Distinct()
            .CountAsync();

        return new DashboardStatsResponse(
            totalStorageUsed,
            user.AccountStorageLimitBytes,
            totalFiles,
            memberships.Count,
            sharedDrives,
            totalMembers);
    }
}
