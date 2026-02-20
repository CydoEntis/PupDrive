using System.IO.Compression;
using ErrorHound.BuiltIn;
using Microsoft.EntityFrameworkCore;
using PupDrive.Domain.Entities;
using PupDrive.Features.Shared.Constants;
using PupDrive.Features.Shared.Extensions;
using PupDrive.Infrastructure.Data;
using StashPup.Core.Interfaces;

namespace PupDrive.Features.Folders.DownloadFolderZip;

public static class DownloadFolderZipHandler
{
    public static async Task<(MemoryStream ZipStream, string FolderName)> ExecuteAsync(
        Guid driveId,
        Guid folderId,
        AppDbContext db,
        HttpContext context,
        IFileStorage fileStorage)
    {
        var userId = context.GetCurrentUserId();

        var member = await db.DriveMembers
            .FirstOrDefaultAsync(m => m.DriveId == driveId && m.UserId == userId);

        if (member is null)
            throw new ForbiddenError(ErrorMessages.NotDriveMember);

        var folder = await db.DriveFolders
            .FirstOrDefaultAsync(f => f.Id == folderId && f.DriveId == driveId);

        if (folder is null)
            throw new NotFoundError(ErrorMessages.FolderNotFound);

        // Collect all files recursively
        var allFiles = new List<(DriveFile File, string RelativePath)>();
        await CollectFilesRecursivelyAsync(folderId, driveId, "", db, allFiles);

        var memoryStream = new MemoryStream();
        using (var archive = new ZipArchive(memoryStream, ZipArchiveMode.Create, leaveOpen: true))
        {
            foreach (var (file, relativePath) in allFiles)
            {
                var entryPath = string.IsNullOrEmpty(relativePath)
                    ? file.Name
                    : $"{relativePath}/{file.Name}";

                var entry = archive.CreateEntry(entryPath, CompressionLevel.Fastest);

                var fileResult = await fileStorage.GetAsync(file.StorageFileId);
                if (fileResult.Success && fileResult.Data is not null)
                {
                    await using var entryStream = entry.Open();
                    await fileResult.Data.CopyToAsync(entryStream);
                }
            }
        }

        memoryStream.Position = 0;
        return (memoryStream, folder.Name);
    }

    private static async Task CollectFilesRecursivelyAsync(
        Guid folderId,
        Guid driveId,
        string currentPath,
        AppDbContext db,
        List<(DriveFile File, string RelativePath)> allFiles)
    {
        // Get files in current folder
        var files = await db.DriveFiles
            .Where(f => f.FolderId == folderId && f.DriveId == driveId)
            .ToListAsync();

        foreach (var file in files)
        {
            allFiles.Add((file, currentPath));
        }

        // Get child folders and recurse
        var childFolders = await db.DriveFolders
            .Where(f => f.ParentFolderId == folderId && f.DriveId == driveId)
            .ToListAsync();

        foreach (var childFolder in childFolders)
        {
            var childPath = string.IsNullOrEmpty(currentPath)
                ? childFolder.Name
                : $"{currentPath}/{childFolder.Name}";

            await CollectFilesRecursivelyAsync(childFolder.Id, driveId, childPath, db, allFiles);
        }
    }
}
