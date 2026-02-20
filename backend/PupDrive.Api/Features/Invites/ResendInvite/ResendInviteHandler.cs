using ErrorHound.BuiltIn;
using Microsoft.EntityFrameworkCore;
using PupDrive.Domain.Entities;
using PupDrive.Features.Invites.Models;
using PupDrive.Features.Shared.Constants;
using PupDrive.Features.Shared.Extensions;
using PupDrive.Infrastructure.Data;

namespace PupDrive.Features.Invites.ResendInvite;

/// <summary>
/// Handler for resending a drive invite.
/// Deletes the old invite and creates a fresh one with a new token and expiry.
/// Only Owner or Manager can resend invites.
/// </summary>
public static class ResendInviteHandler
{
    public static async Task<DriveInviteResponse> ExecuteAsync(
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

        var oldInvite = await db.DriveInvites
            .FirstOrDefaultAsync(i => i.Id == inviteId && i.DriveId == driveId);

        if (oldInvite is null)
            throw new NotFoundError(ErrorMessages.InviteNotFound);

        var inviter = await db.Users.FindAsync(userId)
            ?? throw new NotFoundError("Inviter user not found.");

        // Delete the old invite and create a fresh one
        db.DriveInvites.Remove(oldInvite);

        var newInvite = new DriveInvite
        {
            DriveId = driveId,
            InviterId = userId,
            InvitedUserEmail = oldInvite.InvitedUserEmail,
            Role = oldInvite.Role,
            Token = Guid.NewGuid().ToString("N"),
            Status = InviteStatus.Pending,
            ExpiresAt = DateTime.UtcNow.AddMinutes(15)
        };

        db.DriveInvites.Add(newInvite);
        await db.SaveChangesAsync();

        return new DriveInviteResponse(
            newInvite.Id,
            newInvite.InvitedUserEmail,
            inviter.Email,
            inviter.Name,
            newInvite.Role.ToString(),
            newInvite.Status.ToString(),
            newInvite.ExpiresAt,
            newInvite.CreatedAt);
    }
}
