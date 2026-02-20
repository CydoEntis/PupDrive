using PupDrive.Domain.Entities;
using PupDrive.Features.Shared.Extensions;
using PupDrive.Infrastructure.Data;

namespace PupDrive.Features.Admin.UnlockUser;

/// <summary>
/// Handler for UnlockUser operation.
/// Contains business logic for unlocking user account.
/// </summary>
public static class UnlockUserHandler
{
    public static async Task ExecuteAsync(AppDbContext db, string userId)
    {
        var user = await db.GetUserByIdAsync(userId);

        user.IsLocked = false;
        user.LockedUntil = null;
        user.FailedLoginAttempts = 0;
        user.LockoutEnd = null;
        await db.SaveChangesAsync();
    }
}
