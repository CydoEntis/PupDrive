/*
 * Account Feature - Vertical Slice Architecture
 * 
 * This file demonstrates proper vertical slice architecture where:
 * 1. Each feature is self-contained in its own folder
 * 2. Each operation has its own folder with descriptive Handler and Endpoint files
 * 3. Feature exposes a single Map() method for registration
 * 
 * STRUCTURE:
 * Features/Account/
 *   ├── Models/              ← Shared DTOs
 *   ├── Mappers/             ← Entity→DTO mappers
 *   ├── GetAccount/          ← Operation folder
 *   │   ├── GetAccountHandler.cs       ← Business logic
 *   │   └── GetAccountEndpoint.cs      ← HTTP mapping
 *   ├── UpdateAccount/
 *   │   ├── UpdateAccountHandler.cs
 *   │   └── UpdateAccountEndpoint.cs
 *   ├── UploadAvatar/
 *   ├── DeleteAvatar/
 *   ├── DeleteAccount/
 *   └── AccountEndpoints.cs  ← You are here (registers all endpoints)
 * 
 * REGISTRATION: Called from Program.cs
 *   AccountEndpoints.Map(app);
 * 
 * TO ADD NEW ENDPOINT:
 * 1. Create NewOperation/ folder
 * 2. Add NewOperationHandler.cs (business logic)
 * 3. Add NewOperationEndpoint.cs (HTTP mapping)
 * 4. Register: NewOperation.NewOperationEndpoint.Map(group) below
 * 5. Done! Everything is self-contained
 */

using PupDrive.Features.Demo;

namespace PupDrive.Features.Account;

/// <summary>
/// Account feature endpoint registration.
/// Maps all account-related endpoints under /api/account.
/// </summary>
public static class AccountEndpoints
{
    /// <summary>
    /// Registers all account endpoints.
    /// Called from Program.cs: AccountEndpoints.Map(app);
    /// </summary>
    public static void Map(WebApplication app)
    {
        var group = app.MapGroup("/api/account")
            .RequireAuthorization()
            .WithTags("Account");

        GetAccount.GetAccountEndpoint.Map(group);
        UpdateAccount.UpdateAccountEndpoint.Map(group).AddEndpointFilter<DemoRestrictionFilter>();
        UploadAvatar.UploadAvatarEndpoint.Map(group).AddEndpointFilter<DemoRestrictionFilter>();
        DeleteAvatar.DeleteAvatarEndpoint.Map(group).AddEndpointFilter<DemoRestrictionFilter>();
        DeleteAccount.DeleteAccountEndpoint.Map(group).AddEndpointFilter<DemoRestrictionFilter>();
    }
}
