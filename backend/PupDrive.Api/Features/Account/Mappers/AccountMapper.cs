using PupDrive.Domain.Entities;
using PupDrive.Features.Account.Models;

namespace PupDrive.Features.Account.Mappers;

public static class AccountMapper
{
    public static AccountResponse ToAccountResponse(this User user, bool requiresEmailVerification)
    {
        return new AccountResponse(
            user.Id,
            user.Email,
            user.FirstName,
            user.LastName,
            user.AvatarUrl,
            user.Roles,
            user.IsEmailVerified,
            !string.IsNullOrEmpty(user.PasswordHash),
            requiresEmailVerification,
            user.IsDemoAccount
        );
    }
}
