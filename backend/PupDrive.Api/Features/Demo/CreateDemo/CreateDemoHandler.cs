using PupDrive.Domain.Entities;
using PupDrive.Features.Demo.Models;
using PupDrive.Features.Shared.Constants;
using PupDrive.Infrastructure.Data;
using StashPup.Core.Interfaces;

namespace PupDrive.Features.Demo.CreateDemo;

public static class CreateDemoHandler
{
    public static async Task<DemoLoginResponse> ExecuteAsync(AppDbContext db, IFileStorage storage)
    {
        var now = DateTime.UtcNow;
        var emailId = Guid.NewGuid().ToString("N")[..8];
        var email = $"demo-{emailId}@demo.pupdrive.dev";
        var password = Guid.NewGuid().ToString("N");

        var user = new User
        {
            Id = Guid.NewGuid().ToString(),
            Email = email,
            PasswordHash = BCrypt.Net.BCrypt.HashPassword(password),
            FirstName = "Demo",
            LastName = "User",
            Roles = new List<string> { UserRoles.User },
            IsEmailVerified = true,
            IsLocked = false,
            IsDemoAccount = true,
            Plan = SubscriptionPlan.Standard,
            AccountStorageLimitBytes = SubscriptionPlan.Standard.ToStorageBytes(),
            CreatedAt = now,
            UpdatedAt = now
        };

        db.Users.Add(user);
        await db.SaveChangesAsync();

        await DemoSeeder.SeedDemoDataAsync(db, user, now, storage);

        return new DemoLoginResponse(email, password);
    }
}
