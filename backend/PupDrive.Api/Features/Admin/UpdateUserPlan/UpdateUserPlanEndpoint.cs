using PupDrive.Infrastructure.Data;
using SuccessHound.AspNetExtensions;

namespace PupDrive.Features.Admin.UpdateUserPlan;

/// <summary>
/// Endpoint mapping for UpdateUserPlan: POST /api/admin/users/{userId}/plan
/// </summary>
public static class UpdateUserPlanEndpoint
{
    public static RouteHandlerBuilder Map(RouteGroupBuilder group)
    {
        return group.MapPost("/users/{userId}/plan",
            async (string userId, UpdateUserPlanRequest request, AppDbContext db, HttpContext context) =>
            {
                await UpdateUserPlanHandler.ExecuteAsync(db, userId, request);
                return new { message = "User plan updated successfully" }.Ok(context);
            });
    }
}
