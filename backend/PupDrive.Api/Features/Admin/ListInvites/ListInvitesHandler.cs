using Microsoft.EntityFrameworkCore;
using PupDrive.Infrastructure.Data;
using SuccessHound.Pagination.Extensions;
using SuccessHound.Pagination.Helpers;

namespace PupDrive.Features.Admin.ListInvites;

/// <summary>
/// Handler for ListInvites operation.
/// Contains business logic for retrieving a paginated list of invite tokens.
/// </summary>
public static class ListInvitesHandler
{
    public static async Task<object> ExecuteAsync(AppDbContext db, HttpContext context, int page = 1, int pageSize = 10)
    {
        (page, pageSize) = PaginationHelpers.Normalize(page, pageSize);

        var query = db.InviteTokens
            .Include(i => i.CreatedBy)
            .OrderByDescending(i => i.CreatedAt)
            .Select(i => new
            {
                id = i.Id,
                token = i.Token,
                email = i.Email,
                createdByUserId = i.CreatedByUserId,
                createdByEmail = i.CreatedBy.Email,
                isUsed = i.IsUsed,
                isExpired = i.ExpiresAt < DateTime.UtcNow,
                expiresAt = i.ExpiresAt,
                createdAt = i.CreatedAt
            });

        return await query.ToPagedResultAsync(page, pageSize, context);
    }
}
