using PupDrive.Infrastructure.Data;
using SuccessHound.AspNetExtensions;

namespace PupDrive.Features.Members.LeaveDrive;

/// <summary>
/// Endpoint mapping for LeaveDrive: POST /api/drives/{driveId}/members/leave
/// </summary>
public static class LeaveDriveEndpoint
{
    public static RouteHandlerBuilder Map(RouteGroupBuilder group)
    {
        return group.MapPost("/leave", async (
            AppDbContext db,
            HttpContext context,
            Guid driveId) =>
        {
            await LeaveDriveHandler.ExecuteAsync(db, context, driveId);
            return new { message = "You have left the drive." }.Ok(context);
        });
    }
}
