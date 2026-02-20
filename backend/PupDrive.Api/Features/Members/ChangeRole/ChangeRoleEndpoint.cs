using PupDrive.Infrastructure.Data;
using SuccessHound.AspNetExtensions;

namespace PupDrive.Features.Members.ChangeRole;

/// <summary>
/// Endpoint mapping for ChangeRole: PUT /api/drives/{driveId}/members/{userId}/role
/// </summary>
public static class ChangeRoleEndpoint
{
    public static RouteHandlerBuilder Map(RouteGroupBuilder group)
    {
        return group.MapPut("/{userId}/role", async (
            AppDbContext db,
            HttpContext context,
            Guid driveId,
            string userId,
            ChangeRoleRequest request) =>
        {
            var response = await ChangeRoleHandler.ExecuteAsync(db, context, driveId, userId, request);
            return response.Ok(context);
        });
    }
}
