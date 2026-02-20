using ErrorHound.BuiltIn;
using Microsoft.EntityFrameworkCore;
using PupDrive.Domain.Entities;
using PupDrive.Features.Shared.Constants;
using PupDrive.Features.Shared.Extensions;
using PupDrive.Infrastructure.Data;

namespace PupDrive.Features.Members.RemoveMember;

/// <summary>
/// Handler for RemoveMember operation.
/// Owner can remove anyone except themselves. Manager can only remove Members.
/// </summary>
public static class RemoveMemberHandler
{
    public static async Task ExecuteAsync(
        AppDbContext db,
        HttpContext context,
        Guid driveId,
        string userId)
    {
        var currentUserId = context.GetCurrentUserId();

        // Get current user's membership
        var currentMember = await db.DriveMembers
            .FirstOrDefaultAsync(m => m.DriveId == driveId && m.UserId == currentUserId);

        if (currentMember is null)
            throw new ForbiddenError(ErrorMessages.NotDriveMember);

        // Only Owner or Manager can remove members
        if (currentMember.Role is not (DriveRole.Owner or DriveRole.Manager))
            throw new ForbiddenError(ErrorMessages.OwnersAndManagersOnly);

        // Cannot remove yourself (use leave instead)
        if (currentUserId == userId)
            throw new BadRequestError("Cannot remove yourself. Use the leave endpoint instead.");

        // Get target member
        var targetMember = await db.DriveMembers
            .FirstOrDefaultAsync(m => m.DriveId == driveId && m.UserId == userId);

        if (targetMember is null)
            throw new NotFoundError("Member not found in this drive.");

        // Cannot remove the Owner
        if (targetMember.Role == DriveRole.Owner)
            throw new ForbiddenError(ErrorMessages.CannotRemoveOwner);

        // Manager can only remove Members (not other Managers)
        if (currentMember.Role == DriveRole.Manager && targetMember.Role == DriveRole.Manager)
            throw new ForbiddenError("Managers cannot remove other managers.");

        db.DriveMembers.Remove(targetMember);
        await db.SaveChangesAsync();
    }
}
