using ErrorHound.BuiltIn;
using Microsoft.EntityFrameworkCore;
using PupDrive.Domain.Entities;
using PupDrive.Features.Files.Models;
using PupDrive.Features.Shared.Constants;
using PupDrive.Features.Shared.Extensions;
using PupDrive.Infrastructure.Data;
using StashPup.Core.Interfaces;

namespace PupDrive.Features.Files.BulkUpload;

public static class BulkUploadHandler
{
    public static async Task<List<FileResponse>> ExecuteAsync(
        Guid driveId,
        IFormFileCollection files,
        Guid? folderId,
        AppDbContext db,
        IFileStorage storage,
        HttpContext context)
    {
        var userId = context.GetCurrentUserId();

        var member = await db.DriveMembers
            .FirstOrDefaultAsync(m => m.DriveId == driveId && m.UserId == userId)
            ?? throw new ForbiddenError(ErrorMessages.NotDriveMember);

        var drive = await db.Drives
            .FirstOrDefaultAsync(d => d.Id == driveId)
            ?? throw new NotFoundError(ErrorMessages.DriveNotFound);

        if (files.Count == 0)
            throw new BadRequestError("No files provided.");

        var targetFolderId = folderId ?? drive.RootFolderId
            ?? throw new BadRequestError("Drive has no root folder.");

        var folderExists = await db.DriveFolders
            .AnyAsync(f => f.Id == targetFolderId && f.DriveId == driveId);

        if (!folderExists)
            throw new BadRequestError("Target folder does not exist in this drive.");

        var totalUploadSize = files.Sum(f => f.Length);

        var usedStorage = await db.DriveFiles
            .Where(f => f.DriveId == driveId)
            .SumAsync(f => f.SizeInBytes);

        var availableStorage = drive.AllocatedStorageBytes - usedStorage;

        if (totalUploadSize > availableStorage)
            throw new BadRequestError("Insufficient storage space in this drive for all files.");

        var uploader = await db.Users.FindAsync(userId);
        var uploaderName = uploader?.Name ?? uploader?.Email ?? "Unknown";

        var responses = new List<FileResponse>();

        foreach (var file in files)
        {
            if (file.Length == 0)
                throw new BadRequestError($"File '{file.FileName}' is empty.");

            if (file.Length > DomainDefaults.MaxFileSizeBytes)
                throw new BadRequestError($"File '{file.FileName}' exceeds the maximum allowed size of {DomainDefaults.MaxFileSizeBytes / (1024 * 1024)} MB.");

            await using var stream = file.OpenReadStream();
            var stashResult = await storage.SaveAsync(stream, file.FileName, folder: $"drive-{driveId}/{targetFolderId}");

            var driveFile = new DriveFile
            {
                Name = file.FileName,
                SizeInBytes = file.Length,
                MimeType = file.ContentType ?? DomainDefaults.FallbackMimeType,
                StorageFileId = stashResult.Data.Id,
                DriveId = driveId,
                FolderId = targetFolderId,
                UploaderId = userId
            };

            db.DriveFiles.Add(driveFile);

            responses.Add(new FileResponse(
                Id: driveFile.Id,
                Name: driveFile.Name,
                SizeInBytes: driveFile.SizeInBytes,
                MimeType: driveFile.MimeType,
                DriveId: driveFile.DriveId,
                FolderId: driveFile.FolderId,
                UploaderId: driveFile.UploaderId,
                UploaderName: uploaderName,
                CreatedAt: driveFile.CreatedAt));
        }

        await db.SaveChangesAsync();

        return responses;
    }
}
