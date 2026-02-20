using PupDrive.Infrastructure.Data;
using SuccessHound.AspNetExtensions;

namespace PupDrive.Features.Members.RemoveMember;

/// <summary>
/// Endpoint mapping for RemoveMember: DELETE /api/drives/{driveId}/members/{userId}
/// </summary>
public static class RemoveMemberEndpoint
{
    public static RouteHandlerBuilder Map(RouteGroupBuilder group)
    {
        return group.MapDelete("/{userId}", async (
            AppDbContext db,
            HttpContext context,
            Guid driveId,
            string userId) =>
        {
            await RemoveMemberHandler.ExecuteAsync(db, context, driveId, userId);
            return SuccessHound.AspNetExtensions.SuccessHoundResultsExtensions.Deleted();
        });
    }
}
