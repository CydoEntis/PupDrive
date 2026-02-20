using Pawthorize.Abstractions;
using Pawthorize.Endpoints.Register;
using PupDrive.Domain.Entities;
using PupDrive.Features.Shared.Constants;

namespace PupDrive.Infrastructure.Auth;

public class UserFactory : IUserFactory<User, RegisterRequest>
{
    public User CreateUser(RegisterRequest request, string passwordHash)
    {
        return new User
        {
            Id = Guid.NewGuid().ToString(),
            Email = request.Email,
            PasswordHash = passwordHash,
            FirstName = request.FirstName,
            LastName = request.LastName,
            IsEmailVerified = false,
            IsLocked = false,
            Roles = new List<string> { UserRoles.User }
        };
    }
}
