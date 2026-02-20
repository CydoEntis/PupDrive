using Microsoft.EntityFrameworkCore;
using PupDrive.Domain.Entities;
using PupDrive.Features.Shared.Constants;
using PupDrive.Infrastructure.Data;

namespace PupDrive.Features.Admin.SystemStats;

/// <summary>
/// Handler for SystemStats operation.
/// Contains business logic for retrieving system-wide statistics.
/// </summary>
public static class SystemStatsHandler
{
    public static async Task<object> ExecuteAsync(AppDbContext db)
    {
        var totalUsers = await db.Users.CountAsync();
        var adminUsers = await db.Users.CountAsync(u => u.Roles.Contains(UserRoles.Admin));
        var lockedUsers = await db.Users.CountAsync(u => u.IsLocked);
        var activeUsers = totalUsers - lockedUsers;

        var totalStorageUsed = await db.DriveFiles.SumAsync(f => f.SizeInBytes);

        var lastUserRegistered = await db.Users
            .OrderByDescending(u => u.CreatedAt)
            .Select(u => (DateTime?)u.CreatedAt)
            .FirstOrDefaultAsync();

        var usersByPlan = await db.Users
            .GroupBy(u => u.Plan)
            .Select(g => new { Plan = g.Key, Count = g.Count() })
            .ToDictionaryAsync(x => x.Plan.ToString(), x => x.Count);

        return new
        {
            totalUsers,
            adminUsers,
            lockedUsers,
            activeUsers,
            totalStorageUsed,
            lastUserRegistered,
            usersByPlan
        };
    }
}
