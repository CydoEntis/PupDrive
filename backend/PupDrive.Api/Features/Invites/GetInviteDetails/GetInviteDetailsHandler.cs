using ErrorHound.BuiltIn;
using Microsoft.EntityFrameworkCore;
using PupDrive.Domain.Entities;
using PupDrive.Features.Invites.Models;
using PupDrive.Infrastructure.Data;

namespace PupDrive.Features.Invites.GetInviteDetails;

/// <summary>
/// Handler for GetInviteDetails operation.
/// Returns invite info for the acceptance page. No auth required.
/// Validates token exists, is not expired, and is still pending.
/// </summary>
public static class GetInviteDetailsHandler
{
    public static async Task<InviteResponse> ExecuteAsync(
        AppDbContext db,
        string token)
    {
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
