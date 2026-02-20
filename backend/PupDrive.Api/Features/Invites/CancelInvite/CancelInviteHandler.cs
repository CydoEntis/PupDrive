using ErrorHound.BuiltIn;
using Microsoft.EntityFrameworkCore;
using PupDrive.Domain.Entities;
using PupDrive.Features.Shared.Constants;
using PupDrive.Features.Shared.Extensions;
using PupDrive.Infrastructure.Data;

namespace PupDrive.Features.Invites.CancelInvite;

/// <summary>
/// Handler for cancelling a pending drive invite.
/// Only Owner or Manager can cancel invites.
/// </summary>
public static class CancelInviteHandler
{
    public static async Task ExecuteAsync(
        AppDbContext db,
        HttpContext context,
        Guid driveId,
        Guid inviteId)
    {
        var userId = context.GetCurrentUserId();

        var currentMember = await db.DriveMembers
            .FirstOrDefaultAsync(m => m.DriveId == driveId && m.UserId == userId);

        if (currentMember is null)
            throw new ForbiddenError(ErrorMessages.NotDriveMember);

        if (currentMember.Role is not (DriveRole.Owner or DriveRole.Manager))
            throw new ForbiddenError(ErrorMessages.OwnersAndManagersOnly);

        var invite = await db.DriveInvites
            .FirstOrDefaultAsync(i => i.Id == inviteId
                && i.DriveId == driveId
                && i.Status == InviteStatus.Pending);

        if (invite is null)
            throw new NotFoundError(ErrorMessages.InviteNotFound);

        db.DriveInvites.Remove(invite);
        await db.SaveChangesAsync();
    }
}
