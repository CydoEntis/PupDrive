using ErrorHound.BuiltIn;
using Microsoft.EntityFrameworkCore;
using PupDrive.Domain.Entities;
using PupDrive.Features.Invites.Models;
using PupDrive.Features.Shared.Extensions;
using PupDrive.Infrastructure.Data;

namespace PupDrive.Features.Invites.AcceptInvite;

/// <summary>
/// Handler for AcceptInvite operation.
/// Validates the token, checks email matches authenticated user,
/// creates a DriveMember, and updates invite status to Accepted.
/// </summary>
public static class AcceptInviteHandler
{
    public static async Task<InviteResponse> ExecuteAsync(
        AppDbContext db,
        HttpContext context,
        string token)
    {
        var userId = context.GetCurrentUserId();
        var user = await db.GetCurrentUserAsync(context);

        var invite = await db.DriveInvites
            .Include(i => i.Drive)
            .Include(i => i.Inviter)
            .FirstOrDefaultAsync(i => i.Token == token);

        if (invite is null)
            throw new NotFoundError("Invite not found.");

        if (invite.Status != InviteStatus.Pending)
            throw new BadRequestError($"This invite has already been {invite.Status.ToString().ToLowerInvariant()}.");

        if (invite.ExpiresAt <= DateTime.UtcNow)
            throw new BadRequestError("This invite has expired.");

        // Verify the authenticated user's email matches the invite
        if (!string.Equals(user.Email, invite.InvitedUserEmail, StringComparison.OrdinalIgnoreCase))
            throw new ForbiddenError("This invite was sent to a different email address.");

        // Check if user is already a member
        var existingMember = await db.DriveMembers
            .AnyAsync(m => m.DriveId == invite.DriveId && m.UserId == userId);

        if (existingMember)
            throw new ConflictError("You are already a member of this drive.");

        // Create the membership
        var member = new DriveMember
        {
            UserId = userId,
            DriveId = invite.DriveId,
            Role = invite.Role,
            JoinedAt = DateTime.UtcNow,
            LastAccessedAt = DateTime.UtcNow
        };

        db.DriveMembers.Add(member);

        // Update invite status
        invite.Status = InviteStatus.Accepted;

        await db.SaveChangesAsync();

        return new InviteResponse(
            invite.Id,
            invite.DriveId,
            invite.Drive.Name,
            invite.Drive.Color,
            invite.Inviter.Email,
            invite.Inviter.Name,
            invite.InvitedUserEmail,
            invite.Role.ToString(),
            invite.Status.ToString(),
            invite.ExpiresAt,
            invite.CreatedAt);
    }
}
