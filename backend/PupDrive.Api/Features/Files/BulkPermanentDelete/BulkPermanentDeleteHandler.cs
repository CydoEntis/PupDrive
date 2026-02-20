using ErrorHound.BuiltIn;
using Microsoft.EntityFrameworkCore;
using PupDrive.Domain.Entities;
using PupDrive.Features.Shared.Constants;
using PupDrive.Features.Shared.Extensions;
using PupDrive.Infrastructure.Data;
using StashPup.Core.Interfaces;

namespace PupDrive.Features.Files.BulkPermanentDelete;

public static class BulkPermanentDeleteHandler
{
    public static async Task<int> ExecuteAsync(
        Guid driveId,
        BulkPermanentDeleteRequest request,
        AppDbContext db,
        IFileStorage storage,
        HttpContext context)
    {
        var userId = context.GetCurrentUserId();

        var member = await db.DriveMembers
            .FirstOrDefaultAsync(m => m.DriveId == driveId && m.UserId == userId)
            ?? throw new ForbiddenError(ErrorMessages.NotDriveMember);

        if (member.Role == DriveRole.Member)
            throw new ForbiddenError(ErrorMessages.OwnersAndManagersOnly);

        if (request.FileIds.Count == 0)
            throw new BadRequestError("No file IDs provided.");

        var files = await db.DriveFiles
            .IgnoreQueryFilters()
            .Where(f => request.FileIds.Contains(f.Id) && f.DriveId == driveId)
            .ToListAsync();

        if (files.Count == 0)
            throw new NotFoundError("No matching files found.");

        var storageFileIds = files.Select(f => f.StorageFileId).ToArray();
        await storage.BulkDeleteAsync(storageFileIds);

        db.DriveFiles.RemoveRange(files);
        await db.SaveChangesAsync();

        return files.Count;
    }
}
