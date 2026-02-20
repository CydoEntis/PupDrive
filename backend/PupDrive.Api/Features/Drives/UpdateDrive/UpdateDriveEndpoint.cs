using PupDrive.Infrastructure.Data;
using SuccessHound.AspNetExtensions;

namespace PupDrive.Features.Drives.UpdateDrive;

public static class UpdateDriveEndpoint
{
    public static RouteHandlerBuilder Map(RouteGroupBuilder group)
    {
        return group.MapPut("/{driveId:guid}",
            async (AppDbContext db, HttpContext context, Guid driveId, UpdateDriveRequest request) =>
            {
                var response = await UpdateDriveHandler.ExecuteAsync(db, context, driveId, request);
                return response.Updated(context);
            });
    }
}
