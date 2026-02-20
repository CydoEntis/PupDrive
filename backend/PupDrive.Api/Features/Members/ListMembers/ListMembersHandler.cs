using ErrorHound.BuiltIn;
using Microsoft.EntityFrameworkCore;
using PupDrive.Features.Members.Models;
using PupDrive.Features.Shared.Constants;
using PupDrive.Features.Shared.Extensions;
using PupDrive.Infrastructure.Data;
using SuccessHound.Pagination.Extensions;
using SuccessHound.Pagination.Helpers;

namespace PupDrive.Features.Members.ListMembers;

/// <summary>
/// Handler for ListMembers operation.
/// Returns paginated list of drive members with user info.
/// </summary>
public static class ListMembersHandler
{
    public static async Task<object> ExecuteAsync(
        AppDbContext db,
        HttpContext context,
        Guid driveId,
        int page = 1,
        int pageSize = 20,
        string? searchTerm = null)
    {
        var userId = context.GetCurrentUserId();
        (page, pageSize) = PaginationHelpers.Normalize(page, pageSize);

        // Verify the current user is a member of this drive
        var isMember = await db.DriveMembers
            .AnyAsync(m => m.DriveId == driveId && m.UserId == userId);

        if (!isMember)
            throw new ForbiddenError(ErrorMessages.NotDriveMember);

        var query = db.DriveMembers
            .Where(m => m.DriveId == driveId)
            .Include(m => m.User)
            .AsQueryable();

        if (!string.IsNullOrWhiteSpace(searchTerm))
        {
            var term = searchTerm.Trim().ToLower();
            query = query.Where(m =>
                m.User.Email.ToLower().Contains(term) ||
                (m.User.FirstName != null && m.User.FirstName.ToLower().Contains(term)) ||
                (m.User.LastName != null && m.User.LastName.ToLower().Contains(term)));
        }

        var projectedQuery = query
            .OrderBy(m => m.Role)
            .ThenBy(m => m.JoinedAt)
            .Select(m => new MemberResponse(
                m.Id,
                m.UserId,
                m.User.Email,
                m.User.FirstName,
                m.User.LastName,
                m.User.AvatarUrl,
                m.Role.ToString(),
                m.JoinedAt,
                m.LastAccessedAt,
                db.DriveFiles.Count(f => f.DriveId == driveId && f.UploaderId == m.UserId)));

        return await projectedQuery.ToPagedResultAsync(page, pageSize, context);
    }
}
