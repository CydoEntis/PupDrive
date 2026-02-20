using Microsoft.EntityFrameworkCore;
using PupDrive.Domain.Entities;
using PupDrive.Features.Shared.Constants;

namespace PupDrive.Infrastructure.Data;

public static class DbSeeder
{
    // Default credentials - change these or remove seeding in production!
    private const string AdminEmail = "admin@pupdrive.dev";
    private const string AdminPassword = "Admin123!";

    private const string UserEmail = "user@pupdrive.dev";
    private const string UserPassword = "User123!";

    public static async Task SeedAsync(IServiceProvider serviceProvider)
    {
        using var scope = serviceProvider.CreateScope();
        var context = scope.ServiceProvider.GetRequiredService<AppDbContext>();
        var logger = scope.ServiceProvider.GetRequiredService<ILogger<AppDbContext>>();

        await context.Database.MigrateAsync();

        var seeded = false;
        var now = DateTime.UtcNow;

        if (!await context.Users.AnyAsync(u => u.Email == AdminEmail))
        {
            var admin = new User
            {
                Id = Guid.NewGuid().ToString(),
                Email = AdminEmail,
                PasswordHash = BCrypt.Net.BCrypt.HashPassword(AdminPassword),
                FirstName = "Admin",
                Roles = new List<string> { UserRoles.Admin, UserRoles.User },
                IsEmailVerified = true,
                IsLocked = false,
                Plan = SubscriptionPlan.Standard,
                AccountStorageLimitBytes = SubscriptionPlan.Standard.ToStorageBytes(),
                CreatedAt = now,
                UpdatedAt = now
            };
            context.Users.Add(admin);
            logger.LogInformation("Seeded admin: {Email} / {Password}", AdminEmail, AdminPassword);
            seeded = true;
        }

        if (!await context.Users.AnyAsync(u => u.Email == UserEmail))
        {
            var user = new User
            {
                Id = Guid.NewGuid().ToString(),
                Email = UserEmail,
                PasswordHash = BCrypt.Net.BCrypt.HashPassword(UserPassword),
                FirstName = "Test",
                LastName = "User",
                Roles = new List<string> { UserRoles.User },
                IsEmailVerified = true,
                IsLocked = false,
                Plan = SubscriptionPlan.Free,
                AccountStorageLimitBytes = SubscriptionPlan.Free.ToStorageBytes(),
                CreatedAt = now,
                UpdatedAt = now
            };
            context.Users.Add(user);
            logger.LogInformation("Seeded user: {Email} / {Password}", UserEmail, UserPassword);
            seeded = true;
        }

        var testUserCount = await context.Users.CountAsync(u => u.Email.StartsWith("test"));
        if (testUserCount < 25)
        {
            var firstNames = new[] { "Alice", "Bob", "Charlie", "Diana", "Eve", "Frank", "Grace", "Henry", "Ivy", "Jack", "Kate", "Leo", "Maya", "Noah", "Olivia", "Paul", "Quinn", "Ruby", "Sam", "Tara", "Uma", "Victor", "Wendy", "Xavier", "Yara", "Zane" };
            var lastNames = new[] { "Smith", "Johnson", "Williams", "Brown", "Jones", "Garcia", "Miller", "Davis", "Rodriguez", "Martinez" };
            var random = new Random(42); // Fixed seed for consistent results

            for (var i = testUserCount; i < 25; i++)
            {
                var firstName = firstNames[i % firstNames.Length];
                var lastName = lastNames[i % lastNames.Length];
                var testUser = new User
                {
                    Id = Guid.NewGuid().ToString(),
                    Email = $"test{i + 1}@pupdrive.dev",
                    PasswordHash = BCrypt.Net.BCrypt.HashPassword("Test123!"),
                    FirstName = firstName,
                    LastName = lastName,
                    Roles = new List<string> { UserRoles.User },
                    IsEmailVerified = random.Next(100) < 80, // 80% verified
                    IsLocked = random.Next(100) < 10, // 10% locked
                    CreatedAt = now,
                    UpdatedAt = now
                };
                context.Users.Add(testUser);
            }
            logger.LogInformation("Seeded 25 test users for pagination testing");
            seeded = true;
        }

        if (seeded)
        {
            await context.SaveChangesAsync();
            logger.LogInformation("Database seeding completed");
        }
        else
        {
            logger.LogInformation("Default accounts already exist, skipping seed");
        }

        // Seed PupDrive demo data (drives, folders, members)
        await SeedDriveDataAsync(context, logger, now);
    }

    private static async Task SeedDriveDataAsync(AppDbContext context, ILogger logger, DateTime now)
    {
        // Skip if drives already exist
        if (await context.Drives.AnyAsync())
        {
            logger.LogInformation("Drives already seeded, skipping drive data");
            return;
        }

        var adminUser = await context.Users.FirstOrDefaultAsync(u => u.Email == AdminEmail);
        var testUser = await context.Users.FirstOrDefaultAsync(u => u.Email == UserEmail);

        if (adminUser is null || testUser is null)
        {
            logger.LogWarning("Admin or test user not found, skipping drive seeding");
            return;
        }

        // Step 1: Create drives and root folders WITHOUT the circular RootFolderId reference
        var personalDrive = new Drive
        {
            Name = "Personal Files",
            Color = DomainDefaults.DefaultColor,
            AllocatedStorageBytes = 2L * 1024 * 1024 * 1024,
            OwnerId = testUser.Id,
            CreatedAt = now,
            UpdatedAt = now
        };
        var personalRoot = new DriveFolder
        {
            Name = DomainDefaults.RootFolderName,
            IsRoot = true,
            DriveId = personalDrive.Id,
            CreatedByUserId = testUser.Id,
            CreatedAt = now
        };

        var workDrive = new Drive
        {
            Name = "Work Documents",
            Color = "#3B82F6",
            AllocatedStorageBytes = 1L * 1024 * 1024 * 1024,
            OwnerId = testUser.Id,
            CreatedAt = now,
            UpdatedAt = now
        };
        var workRoot = new DriveFolder
        {
            Name = DomainDefaults.RootFolderName,
            IsRoot = true,
            DriveId = workDrive.Id,
            CreatedByUserId = testUser.Id,
            CreatedAt = now
        };

        var adminDrive = new Drive
        {
            Name = "Admin Drive",
            Color = "#EF4444",
            AllocatedStorageBytes = 5L * 1024 * 1024 * 1024,
            OwnerId = adminUser.Id,
            CreatedAt = now,
            UpdatedAt = now
        };
        var adminRoot = new DriveFolder
        {
            Name = DomainDefaults.RootFolderName,
            IsRoot = true,
            DriveId = adminDrive.Id,
            CreatedByUserId = adminUser.Id,
            CreatedAt = now
        };

        context.Drives.AddRange(personalDrive, workDrive, adminDrive);
        context.DriveFolders.AddRange(personalRoot, workRoot, adminRoot);

        // Members
        context.DriveMembers.Add(CreateMember(testUser.Id, personalDrive.Id, DriveRole.Owner, now));
        context.DriveMembers.Add(CreateMember(testUser.Id, workDrive.Id, DriveRole.Owner, now));
        context.DriveMembers.Add(CreateMember(adminUser.Id, adminDrive.Id, DriveRole.Owner, now));
        context.DriveMembers.Add(CreateMember(adminUser.Id, personalDrive.Id, DriveRole.Manager, now));

        // Save drives and root folders first (no circular dependency yet)
        await context.SaveChangesAsync();

        // Step 2: Now set RootFolderId on each drive (breaking the circular dep)
        personalDrive.RootFolderId = personalRoot.Id;
        workDrive.RootFolderId = workRoot.Id;
        adminDrive.RootFolderId = adminRoot.Id;

        // Child folders for Personal Files
        var personalChildFolders = new[] { "Photos", "Documents", "Downloads" };
        foreach (var folderName in personalChildFolders)
        {
            context.DriveFolders.Add(new DriveFolder
            {
                Name = folderName,
                IsRoot = false,
                ParentFolderId = personalRoot.Id,
                DriveId = personalDrive.Id,
                CreatedByUserId = testUser.Id,
                CreatedAt = now
            });
        }

        // Child folders for Work Documents
        var workChildFolders = new[] { "Reports", "Presentations" };
        foreach (var folderName in workChildFolders)
        {
            context.DriveFolders.Add(new DriveFolder
            {
                Name = folderName,
                IsRoot = false,
                ParentFolderId = workRoot.Id,
                DriveId = workDrive.Id,
                CreatedByUserId = testUser.Id,
                CreatedAt = now
            });
        }

        await context.SaveChangesAsync();
        logger.LogInformation("Seeded demo drives, folders, and memberships");
    }


    private static DriveMember CreateMember(string userId, Guid driveId, DriveRole role, DateTime joinedAt)
    {
        return new DriveMember
        {
            UserId = userId,
            DriveId = driveId,
            Role = role,
            JoinedAt = joinedAt
        };
    }
}
