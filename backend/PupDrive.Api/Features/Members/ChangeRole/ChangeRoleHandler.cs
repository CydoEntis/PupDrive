using ErrorHound.BuiltIn;
using Microsoft.EntityFrameworkCore;
using PupDrive.Domain.Entities;
using PupDrive.Features.Members.Models;
using PupDrive.Features.Shared.Constants;
using PupDrive.Features.Shared.Extensions;
using PupDrive.Infrastructure.Data;

namespace PupDrive.Features.Members.ChangeRole;

/// <summary>
/// Handler for ChangeRole operation.
/// Owner can change anyone's role. Manager can only change Members.
/// Cannot change own role.
/// </summary>
public static class ChangeRoleHandler
{
    public static async Task<MemberResponse> ExecuteAsync(
        AppDbContext db,
        HttpContext context,
        Guid driveId,
        string userId,
        ChangeRoleRequest request)
    {
        var currentUserId = context.GetCurrentUserId();

        // Get current user's membership
        var currentMember = await db.DriveMembers
            .FirstOrDefaultAsync(m => m.DriveId == driveId && m.UserId == currentUserId);

        if (currentMember is null)
            throw new ForbiddenError(ErrorMessages.NotDriveMember);

        // Only Owner or Manager can change roles
        if (currentMember.Role is not (DriveRole.Owner or DriveRole.Manager))
            throw new ForbiddenError(ErrorMessages.OwnersAndManagersOnly);

        // Cannot change own role
        if (currentUserId == userId)
            throw new BadRequestError("You cannot change your own role.");

        // Get target member
        var targetMember = await db.DriveMembers
            .Include(m => m.User)
            .FirstOrDefaultAsync(m => m.DriveId == driveId && m.UserId == userId);

        if (targetMember is null)
            throw new NotFoundError("Member not found in this drive.");

        // Cannot change the Owner's role
        if (targetMember.Role == DriveRole.Owner)
            throw new ForbiddenError("Cannot change the owner's role.");

        // Manager can only change Members (not other Managers)
        if (currentMember.Role == DriveRole.Manager && targetMember.Role == DriveRole.Manager)
            throw new ForbiddenError("Managers cannot change another manager's role.");

        // Cannot assign Owner role
        if (request.Role == DriveRole.Owner)
            throw new BadRequestError("Cannot assign owner role. Use ownership transfer instead.");

        targetMember.Role = request.Role;
        await db.SaveChangesAsync();

        var fileCount = await db.DriveFiles
            .CountAsync(f => f.DriveId == driveId && f.UploaderId == targetMember.UserId);

        return new MemberResponse(
            targetMember.Id,
            targetMember.UserId,
            targetMember.User.Email,
            targetMember.User.FirstName,
            targetMember.User.LastName,
            targetMember.User.AvatarUrl,
            targetMember.Role.ToString(),
            targetMember.JoinedAt,
            targetMember.LastAccessedAt,
            fileCount);
    }
}
