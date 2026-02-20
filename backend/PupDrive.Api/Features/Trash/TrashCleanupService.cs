using Microsoft.EntityFrameworkCore;
using PupDrive.Features.Shared.Constants;
using PupDrive.Infrastructure.Data;
using StashPup.Core.Interfaces;

namespace PupDrive.Features.Trash;

public class TrashCleanupService : BackgroundService
{
    private readonly IServiceScopeFactory _scopeFactory;
    private readonly ILogger<TrashCleanupService> _logger;
    private static readonly TimeSpan Interval = TimeSpan.FromHours(6);

    public TrashCleanupService(
        IServiceScopeFactory scopeFactory,
        ILogger<TrashCleanupService> logger)
    {
        _scopeFactory = scopeFactory;
        _logger = logger;
    }

    protected override async Task ExecuteAsync(CancellationToken stoppingToken)
    {
        _logger.LogInformation("Trash cleanup service started. Running every {Hours} hours", Interval.TotalHours);

        while (!stoppingToken.IsCancellationRequested)
        {
            try
            {
                await CleanupExpiredTrashAsync(stoppingToken);
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error during trash cleanup");
            }

            await Task.Delay(Interval, stoppingToken);
        }
    }

    private async Task CleanupExpiredTrashAsync(CancellationToken ct)
    {
        using var scope = _scopeFactory.CreateScope();
        var db = scope.ServiceProvider.GetRequiredService<AppDbContext>();
        var storage = scope.ServiceProvider.GetRequiredService<IFileStorage>();

        var cutoff = DateTime.UtcNow.AddDays(-DomainDefaults.TrashRetentionDays);

        // Get expired trashed files
        var expiredFiles = await db.DriveFiles
            .IgnoreQueryFilters()
            .Where(f => f.IsDeleted && f.DeletedAt != null && f.DeletedAt < cutoff)
            .ToListAsync(ct);

        if (expiredFiles.Count > 0)
        {
            // Delete from storage
            var storageFileIds = expiredFiles.Select(f => f.StorageFileId).ToList();
            try
            {
                await storage.BulkDeleteAsync(storageFileIds);
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Failed to delete {Count} files from storage", storageFileIds.Count);
            }

            db.DriveFiles.RemoveRange(expiredFiles);
            _logger.LogInformation("Permanently deleted {Count} expired files", expiredFiles.Count);
        }

        // Get expired trashed folders (only top-level — children get cascaded)
        var expiredFolders = await db.DriveFolders
            .IgnoreQueryFilters()
            .Where(f => f.IsDeleted && f.DeletedAt != null && f.DeletedAt < cutoff)
            .ToListAsync(ct);

        if (expiredFolders.Count > 0)
        {
            // Collect all storage file IDs from these folders and their children
            foreach (var folder in expiredFolders)
            {
                var childFileIds = await CollectStorageFileIdsAsync(folder.Id, folder.DriveId, db, ct);
                if (childFileIds.Count > 0)
                {
                    try
                    {
                        await storage.BulkDeleteAsync(childFileIds);
                    }
                    catch (Exception ex)
                    {
                        _logger.LogError(ex, "Failed to delete storage files for folder {FolderId}", folder.Id);
                    }
                }

                await DeleteFolderRecursivelyAsync(folder.Id, folder.DriveId, db, ct);
                db.DriveFolders.Remove(folder);
            }

            _logger.LogInformation("Permanently deleted {Count} expired folders", expiredFolders.Count);
        }

        if (expiredFiles.Count > 0 || expiredFolders.Count > 0)
        {
            await db.SaveChangesAsync(ct);
        }
    }

    private static async Task<List<Guid>> CollectStorageFileIdsAsync(
        Guid folderId, Guid driveId, AppDbContext db, CancellationToken ct)
    {
        var result = new List<Guid>();

        var fileIds = await db.DriveFiles
            .IgnoreQueryFilters()
            .Where(f => f.FolderId == folderId && f.DriveId == driveId)
            .Select(f => f.StorageFileId)
            .ToListAsync(ct);
        result.AddRange(fileIds);

        var childFolderIds = await db.DriveFolders
            .IgnoreQueryFilters()
            .Where(f => f.ParentFolderId == folderId && f.DriveId == driveId)
            .Select(f => f.Id)
            .ToListAsync(ct);

        foreach (var childId in childFolderIds)
        {
            var childResults = await CollectStorageFileIdsAsync(childId, driveId, db, ct);
            result.AddRange(childResults);
        }

        return result;
    }

    private static async Task DeleteFolderRecursivelyAsync(
        Guid folderId, Guid driveId, AppDbContext db, CancellationToken ct)
    {
        var childFolderIds = await db.DriveFolders
            .IgnoreQueryFilters()
            .Where(f => f.ParentFolderId == folderId && f.DriveId == driveId)
            .Select(f => f.Id)
            .ToListAsync(ct);

        foreach (var childId in childFolderIds)
        {
            await DeleteFolderRecursivelyAsync(childId, driveId, db, ct);

            var childFolder = await db.DriveFolders
                .IgnoreQueryFilters()
                .FirstAsync(f => f.Id == childId, ct);
            db.DriveFolders.Remove(childFolder);
        }

        var files = await db.DriveFiles
            .IgnoreQueryFilters()
            .Where(f => f.FolderId == folderId && f.DriveId == driveId)
            .ToListAsync(ct);
        db.DriveFiles.RemoveRange(files);
    }
}
