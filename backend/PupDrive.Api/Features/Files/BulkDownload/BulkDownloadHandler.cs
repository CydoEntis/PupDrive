using System.IO.Compression;
using ErrorHound.BuiltIn;
using Microsoft.EntityFrameworkCore;
using PupDrive.Features.Shared.Constants;
using PupDrive.Features.Shared.Extensions;
using PupDrive.Infrastructure.Data;
using StashPup.Core.Interfaces;

namespace PupDrive.Features.Files.BulkDownload;

public static class BulkDownloadHandler
{
    public static async Task<Microsoft.AspNetCore.Http.IResult> ExecuteAsync(
        Guid driveId,
        BulkDownloadRequest request,
        AppDbContext db,
        IFileStorage storage,
        HttpContext context)
    {
        var userId = context.GetCurrentUserId();

        var isMember = await db.DriveMembers
            .AnyAsync(m => m.DriveId == driveId && m.UserId == userId);

        if (!isMember)
            throw new ForbiddenError(ErrorMessages.NotDriveMember);

        if (request.FileIds.Count == 0)
            throw new BadRequestError("No file IDs provided.");

        var files = await db.DriveFiles
            .Where(f => request.FileIds.Contains(f.Id) && f.DriveId == driveId)
            .ToListAsync();

        if (files.Count == 0)
            throw new NotFoundError("No matching files found.");

        var memoryStream = new MemoryStream();
        using (var archive = new ZipArchive(memoryStream, ZipArchiveMode.Create, leaveOpen: true))
        {
            foreach (var file in files)
            {
                var streamResult = await storage.GetAsync(file.StorageFileId);
                var entry = archive.CreateEntry(file.Name, CompressionLevel.Fastest);

                await using var entryStream = entry.Open();
                await streamResult.Data!.CopyToAsync(entryStream);
            }
        }

        memoryStream.Position = 0;

        return Results.File(memoryStream, "application/zip", "download.zip");
    }
}
