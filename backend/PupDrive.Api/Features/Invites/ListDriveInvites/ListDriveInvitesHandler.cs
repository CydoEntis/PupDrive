using ErrorHound.BuiltIn;
using Microsoft.EntityFrameworkCore;
using PupDrive.Domain.Entities;
using PupDrive.Features.Invites.Models;
using PupDrive.Features.Shared.Constants;
using PupDrive.Features.Shared.Extensions;
using PupDrive.Infrastructure.Data;
using SuccessHound.AspNetExtensions;

namespace PupDrive.Features.Invites.ListDriveInvites;

/// <summary>
/// Handler for listing pending invites for a drive.
/// Only Owner or Manager can view pending invites.
/// </summary>
public static class ListDriveInvitesHandler
{
    public static async Task<object> ExecuteAsync(
        AppDbContext db,
        HttpContext context,
        Guid driveId)
    {
        var userId = context.GetCurrentUserId();

        var currentMember = await db.DriveMembers
            .FirstOrDefaultAsync(m => m.DriveId == driveId && m.UserId == userId);

        if (currentMember is null)
            throw new ForbiddenError(ErrorMessages.NotDriveMember);

        if (currentMember.Role is not (DriveRole.Owner or DriveRole.Manager))
            throw new ForbiddenError(ErrorMessages.OwnersAndManagersOnly);

        var invites = await db.DriveInvites
            .Where(i => i.DriveId == driveId
                && i.Status == InviteStatus.Pending
                && i.ExpiresAt > DateTime.UtcNow)
            .Include(i => i.Inviter)
            .OrderByDescending(i => i.CreatedAt)
            .Select(i => new DriveInviteResponse(
                i.Id,
                i.InvitedUserEmail,
                i.Inviter.Email,
                i.Inviter.Name,
                i.Role.ToString(),
                i.Status.ToString(),
                i.ExpiresAt,
                i.CreatedAt))
            .ToListAsync();

        return invites.Ok(context);
    }
}
