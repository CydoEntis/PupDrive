using Microsoft.EntityFrameworkCore;
using PupDrive.Infrastructure.Data;

namespace PupDrive.Features.Admin.ValidateRegistrationToken;

/// <summary>
/// Handler for ValidateRegistrationToken operation.
/// Contains business logic for validating a registration invite token.
/// </summary>
public static class ValidateRegistrationTokenHandler
{
    public static async Task<object> ExecuteAsync(AppDbContext db, string token)
    {
        var invite = await db.InviteTokens
            .FirstOrDefaultAsync(i => i.Token == token);

        if (invite is null)
        {
            return new
            {
                valid = false,
                reason = "Token not found"
            };
        }

        if (invite.IsUsed)
        {
            return new
            {
                valid = false,
                reason = "Token has already been used"
            };
        }

        if (invite.ExpiresAt < DateTime.UtcNow)
        {
            return new
            {
                valid = false,
                reason = "Token has expired"
            };
        }

        return new
        {
            valid = true,
            email = invite.Email,
            expiresAt = invite.ExpiresAt
        };
    }
}
