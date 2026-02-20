using ErrorHound.BuiltIn;
using Microsoft.EntityFrameworkCore;
using PupDrive.Domain.Entities;
using PupDrive.Features.Shared.Constants;
using PupDrive.Features.Shared.Extensions;
using PupDrive.Infrastructure.Data;

namespace PupDrive.Features.Members.LeaveDrive;

/// <summary>
/// Handler for LeaveDrive operation.
/// Allows a member to leave a drive. Owners cannot leave.
/// </summary>
public static class LeaveDriveHandler
{
    public static async Task ExecuteAsync(
        AppDbContext db,
        HttpContext context,
        Guid driveId)
    {
        var userId = context.GetCurrentUserId();

        var member = await db.DriveMembers
            .FirstOrDefaultAsync(m => m.DriveId == driveId && m.UserId == userId);

        if (member is null)
            throw new NotFoundError(ErrorMessages.NotDriveMember);

        if (member.Role == DriveRole.Owner)
            throw new BadRequestError("Owners cannot leave a drive. Transfer ownership or delete the drive instead.");

        db.DriveMembers.Remove(member);
        await db.SaveChangesAsync();
    }
}
