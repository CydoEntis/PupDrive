using ErrorHound.BuiltIn;
using Microsoft.EntityFrameworkCore;
using PupDrive.Domain.Entities;
using PupDrive.Features.Invites.Models;
using PupDrive.Features.Shared.Constants;
using PupDrive.Features.Shared.Extensions;
using PupDrive.Infrastructure.Data;

namespace PupDrive.Features.Invites.SendInvite;

/// <summary>
/// Handler for SendInvite operation.
/// Creates a drive invite with a 15-minute expiry token.
/// Only Owner or Manager can send invites.
/// </summary>
public static class SendInviteHandler
{
    public static async Task<InviteResponse> ExecuteAsync(
        AppDbContext db,
        HttpContext context,
        SendInviteRequest request)
    {
        var userId = context.GetCurrentUserId();

        // Validate email
        if (string.IsNullOrWhiteSpace(request.InvitedUserEmail))
            throw new BadRequestError("Email address is required.");

        // Cannot assign Owner role via invite
        if (request.Role == DriveRole.Owner)
            throw new BadRequestError("Cannot invite someone as an owner.");

        // Get the drive
        var drive = await db.Drives
            .FirstOrDefaultAsync(d => d.Id == request.DriveId);

        if (drive is null)
            throw new NotFoundError(ErrorMessages.DriveNotFound);

        // Get current user's membership
        var currentMember = await db.DriveMembers
            .FirstOrDefaultAsync(m => m.DriveId == request.DriveId && m.UserId == userId);

        if (currentMember is null)
            throw new ForbiddenError(ErrorMessages.NotDriveMember);

        // Only Owner or Manager can send invites
        if (currentMember.Role is not (DriveRole.Owner or DriveRole.Manager))
            throw new ForbiddenError(ErrorMessages.OwnersAndManagersOnly);

        // Check if the invited email is already a member
        var existingMember = await db.DriveMembers
            .Include(m => m.User)
            .FirstOrDefaultAsync(m => m.DriveId == request.DriveId && m.User.Email == request.InvitedUserEmail);

        if (existingMember is not null)
            throw new ConflictError(ErrorMessages.AlreadyMember);

        // Check for existing pending invite for this email and drive
        var existingInvite = await db.DriveInvites
            .FirstOrDefaultAsync(i =>
                i.DriveId == request.DriveId &&
                i.InvitedUserEmail == request.InvitedUserEmail &&
                i.Status == InviteStatus.Pending &&
                i.ExpiresAt > DateTime.UtcNow);

        if (existingInvite is not null)
            throw new ConflictError(ErrorMessages.PendingInviteExists);

        // Get inviter info
        var inviter = await db.Users.FindAsync(userId)
            ?? throw new NotFoundError("Inviter user not found.");

        // Create the invite
        var invite = new DriveInvite
        {
            DriveId = request.DriveId,
            InviterId = userId,
            InvitedUserEmail = request.InvitedUserEmail.Trim().ToLowerInvariant(),
            Role = request.Role,
            Token = Guid.NewGuid().ToString("N"),
            Status = InviteStatus.Pending,
            ExpiresAt = DateTime.UtcNow.AddMinutes(15)
        };

        db.DriveInvites.Add(invite);
        await db.SaveChangesAsync();

        return new InviteResponse(
            invite.Id,
            drive.Id,
            drive.Name,
            drive.Color,
            inviter.Email,
            inviter.Name,
            invite.InvitedUserEmail,
            invite.Role.ToString(),
            invite.Status.ToString(),
            invite.ExpiresAt,
            invite.CreatedAt);
    }
}
