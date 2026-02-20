using PupDrive.Domain.Entities;
using PupDrive.Infrastructure.Data;

namespace PupDrive.Features.Admin.CreateRegistrationInvite;

/// <summary>
/// Handler for CreateRegistrationInvite operation.
/// Contains business logic for creating a new registration invite token.
/// </summary>
public static class CreateRegistrationInviteHandler
{
    public static async Task<object> ExecuteAsync(AppDbContext db, string currentUserId, CreateRegistrationInviteRequest request)
    {
        var invite = new InviteToken
        {
            Email = request.Email,
            CreatedByUserId = currentUserId,
            ExpiresAt = DateTime.UtcNow.AddDays(7)
        };

        db.InviteTokens.Add(invite);
        await db.SaveChangesAsync();

        return new
        {
            id = invite.Id,
            token = invite.Token,
            email = invite.Email,
            expiresAt = invite.ExpiresAt,
            createdAt = invite.CreatedAt
        };
    }
}
