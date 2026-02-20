using Microsoft.EntityFrameworkCore;
using PupDrive.Infrastructure.Data;
using StashPup.Core.Interfaces;

namespace PupDrive.Features.Demo;

public class DemoCleanupService : BackgroundService
{
    private readonly IServiceScopeFactory _scopeFactory;
    private readonly ILogger<DemoCleanupService> _logger;
    private static readonly TimeSpan Interval = TimeSpan.FromHours(1);
    private static readonly TimeSpan MaxDemoAge = TimeSpan.FromHours(24);

    public DemoCleanupService(
        IServiceScopeFactory scopeFactory,
        ILogger<DemoCleanupService> logger)
    {
        _scopeFactory = scopeFactory;
        _logger = logger;
    }

    protected override async Task ExecuteAsync(CancellationToken stoppingToken)
    {
        _logger.LogInformation("Demo cleanup service started. Running every {Hours} hour(s)", Interval.TotalHours);

        while (!stoppingToken.IsCancellationRequested)
        {
            try
            {
                await CleanupExpiredDemoAccountsAsync(stoppingToken);
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error during demo account cleanup");
            }

            await Task.Delay(Interval, stoppingToken);
        }
    }

    private async Task CleanupExpiredDemoAccountsAsync(CancellationToken ct)
    {
        using var scope = _scopeFactory.CreateScope();
        var db = scope.ServiceProvider.GetRequiredService<AppDbContext>();
        var storage = scope.ServiceProvider.GetRequiredService<IFileStorage>();

        var cutoff = DateTime.UtcNow - MaxDemoAge;

        var expiredDemoUsers = await db.Users
            .Where(u => u.IsDemoAccount && u.CreatedAt < cutoff)
            .ToListAsync(ct);

        if (expiredDemoUsers.Count == 0) return;

        foreach (var user in expiredDemoUsers)
        {
            // Delete storage files
            var storageFileIds = await db.DriveFiles
                .IgnoreQueryFilters()
                .Where(f => f.UploaderId == user.Id)
                .Select(f => f.StorageFileId)
                .ToListAsync(ct);

            if (storageFileIds.Count > 0)
            {
                try
                {
                    await storage.BulkDeleteAsync(storageFileIds);
                }
                catch (Exception ex)
                {
                    _logger.LogError(ex, "Failed to delete storage files for demo user {UserId}", user.Id);
                }
            }

            // Delete drive files
            var files = await db.DriveFiles
                .IgnoreQueryFilters()
                .Where(f => f.UploaderId == user.Id)
                .ToListAsync(ct);
            db.DriveFiles.RemoveRange(files);

            // Delete drive folders
            var folders = await db.DriveFolders
                .IgnoreQueryFilters()
                .Where(f => f.CreatedByUserId == user.Id)
                .ToListAsync(ct);
            db.DriveFolders.RemoveRange(folders);

            // Delete drive members
            var members = await db.DriveMembers
                .Where(m => m.UserId == user.Id)
                .ToListAsync(ct);
            db.DriveMembers.RemoveRange(members);

            // Delete drives owned by this user
            var drives = await db.Drives
                .Where(d => d.OwnerId == user.Id)
                .ToListAsync(ct);

            // Clear RootFolderId before deleting to avoid FK constraint
            foreach (var drive in drives)
            {
                drive.RootFolderId = null;
            }
            await db.SaveChangesAsync(ct);

            db.Drives.RemoveRange(drives);
            db.Users.Remove(user);
        }

        await db.SaveChangesAsync(ct);
        _logger.LogInformation("Cleaned up {Count} expired demo account(s)", expiredDemoUsers.Count);
    }
}
