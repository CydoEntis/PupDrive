using PupDrive.Infrastructure.Data;
using SuccessHound.AspNetExtensions;

namespace PupDrive.Features.Members.BulkLeave;

/// <summary>
/// Endpoint mapping for BulkLeave: POST /api/drives/{driveId}/members/bulk-leave
/// Note: driveId in the route is ignored; the request body contains the list of drive IDs.
/// This endpoint is mounted under the members group for consistency but operates across drives.
/// </summary>
public static class BulkLeaveEndpoint
{
    public static RouteHandlerBuilder Map(RouteGroupBuilder group)
    {
        return group.MapPost("/bulk-leave", async (
            AppDbContext db,
            HttpContext context,
            BulkLeaveRequest request) =>
        {
            var result = await BulkLeaveHandler.ExecuteAsync(db, context, request);
            return result.Ok(context);
        });
    }
}
