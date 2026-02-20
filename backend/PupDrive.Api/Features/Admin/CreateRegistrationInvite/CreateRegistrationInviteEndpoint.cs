using PupDrive.Features.Shared.Extensions;
using PupDrive.Infrastructure.Data;
using SuccessHound.AspNetExtensions;

namespace PupDrive.Features.Admin.CreateRegistrationInvite;

/// <summary>
/// Endpoint mapping for CreateRegistrationInvite: POST /api/admin/invites
/// </summary>
public static class CreateRegistrationInviteEndpoint
{
    public static RouteHandlerBuilder Map(RouteGroupBuilder group)
    {
        return group.MapPost("/invites",
            async (CreateRegistrationInviteRequest request, AppDbContext db, HttpContext context) =>
            {
                var currentUserId = context.GetCurrentUserId();
                var result = await CreateRegistrationInviteHandler.ExecuteAsync(db, currentUserId, request);
                return result.Created("/api/admin/invites", context);
            });
    }
}
