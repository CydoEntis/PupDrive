/*
 * Admin Feature - Vertical Slice Architecture
 * 
 * This file demonstrates proper vertical slice architecture where:
 * 1. Each feature is self-contained in its own folder
 * 2. Each operation has its own folder with descriptive Handler and Endpoint files
 * 3. Feature exposes a single Map() method for registration
 * 
 * STRUCTURE:
 * Features/Admin/
 *   ├── Models/              ← Shared DTOs
 *   ├── GetUsersList/        ← Operation folder
 *   │   ├── GetUsersListHandler.cs       ← Business logic
 *   │   └── GetUsersListEndpoint.cs      ← HTTP mapping
 *   ├── UpdateUserRoles/
 *   │   ├── UpdateUserRolesHandler.cs
 *   │   └── UpdateUserRolesEndpoint.cs
 *   ├── LockUser/
 *   ├── UnlockUser/
 *   ├── DeleteUser/
 *   └── AdminEndpoints.cs    ← You are here (registers all endpoints)
 * 
 * REGISTRATION: Called from Program.cs
 *   AdminEndpoints.Map(app);
 * 
 * TO ADD NEW ENDPOINT:
 * 1. Create NewOperation/ folder
 * 2. Add NewOperationHandler.cs (business logic)
 * 3. Add NewOperationEndpoint.cs (HTTP mapping)
 * 4. Register: NewOperation.NewOperationEndpoint.Map(group) below
 * 5. Done! Everything is self-contained
 */

using PupDrive.Features.Shared.Constants;

namespace PupDrive.Features.Admin;

/// <summary>
/// Admin feature endpoint registration.
/// Maps all admin-related endpoints under /api/admin.
/// Requires "Admin" role for all endpoints.
/// </summary>
public static class AdminEndpoints
{
    /// <summary>
    /// Registers all admin endpoints.
    /// Called from Program.cs: AdminEndpoints.Map(app);
    /// </summary>
    public static void Map(WebApplication app)
    {
        var group = app.MapGroup("/api/admin")
            .RequireAuthorization(policy => policy.RequireRole(UserRoles.Admin))
            .WithTags("Admin");

        GetUsersList.GetUsersListEndpoint.Map(group);
        UpdateUserRoles.UpdateUserRolesEndpoint.Map(group);
        LockUser.LockUserEndpoint.Map(group);
        UnlockUser.UnlockUserEndpoint.Map(group);
        DeleteUser.DeleteUserEndpoint.Map(group);

        // PupDrive-specific endpoints
        SystemStats.SystemStatsEndpoint.Map(group);
        UpdateUserPlan.UpdateUserPlanEndpoint.Map(group);
        CreateRegistrationInvite.CreateRegistrationInviteEndpoint.Map(group);
        ListInvites.ListInvitesEndpoint.Map(group);
        DeleteExpiredInvites.DeleteExpiredInvitesEndpoint.Map(group);

        // ValidateRegistrationToken is mapped separately (no auth required)
        ValidateRegistrationToken.ValidateRegistrationTokenEndpoint.Map(app);
    }
}
