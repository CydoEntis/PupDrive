using Microsoft.EntityFrameworkCore;
using PupDrive.Infrastructure.Data;

namespace PupDrive.Features.Admin.DeleteExpiredInvites;

/// <summary>
/// Handler for DeleteExpiredInvites operation.
/// Contains business logic for removing expired or used invite tokens.
/// </summary>
public static class DeleteExpiredInvitesHandler
{
    public static async Task<int> ExecuteAsync(AppDbContext db)
    {
        var expiredInvites = await db.InviteTokens
            .Where(i => i.ExpiresAt < DateTime.UtcNow || i.IsUsed)
            .ToListAsync();

        var count = expiredInvites.Count;
        db.InviteTokens.RemoveRange(expiredInvites);
        await db.SaveChangesAsync();

        return count;
    }
}
