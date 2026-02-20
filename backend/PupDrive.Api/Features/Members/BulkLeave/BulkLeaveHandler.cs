using ErrorHound.BuiltIn;
using Microsoft.EntityFrameworkCore;
using PupDrive.Domain.Entities;
using PupDrive.Features.Shared.Extensions;
using PupDrive.Infrastructure.Data;

namespace PupDrive.Features.Members.BulkLeave;

/// <summary>
/// Handler for BulkLeave operation.
/// Allows a user to leave multiple drives at once.
/// Owners cannot leave their drives (those are skipped with a warning).
/// </summary>
public static class BulkLeaveHandler
{
    public static async Task<object> ExecuteAsync(
        AppDbContext db,
        HttpContext context,
        BulkLeaveRequest request)
    {
        var userId = context.GetCurrentUserId();

        if (request.DriveIds is null || request.DriveIds.Count == 0)
            throw new BadRequestError("At least one drive ID is required.");

        var memberships = await db.DriveMembers
            .Where(m => request.DriveIds.Contains(m.DriveId) && m.UserId == userId)
            .ToListAsync();

        var left = new List<Guid>();
        var skippedAsOwner = new List<Guid>();
        var notFound = new List<Guid>();

        var membershipByDrive = memberships.ToDictionary(m => m.DriveId);

        foreach (var driveId in request.DriveIds)
        {
            if (!membershipByDrive.TryGetValue(driveId, out var member))
            {
                notFound.Add(driveId);
                continue;
            }

            if (member.Role == DriveRole.Owner)
            {
                skippedAsOwner.Add(driveId);
                continue;
            }

            db.DriveMembers.Remove(member);
            left.Add(driveId);
        }

        await db.SaveChangesAsync();

        return new
        {
            left,
            skippedAsOwner,
            notFound
        };
    }
}
