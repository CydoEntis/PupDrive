using ErrorHound.BuiltIn;
using Microsoft.EntityFrameworkCore;
using PupDrive.Domain.Entities;
using PupDrive.Features.Shared.Constants;
using PupDrive.Features.Shared.Extensions;
using PupDrive.Infrastructure.Data;

namespace PupDrive.Features.Files.BulkSoftDelete;

public static class BulkSoftDeleteHandler
{
    public static async Task<int> ExecuteAsync(
        Guid driveId,
        BulkSoftDeleteRequest request,
        AppDbContext db,
        HttpContext context)
    {
        var userId = context.GetCurrentUserId();

        var member = await db.DriveMembers
            .FirstOrDefaultAsync(m => m.DriveId == driveId && m.UserId == userId)
            ?? throw new ForbiddenError(ErrorMessages.NotDriveMember);

        if (request.FileIds.Count == 0)
            throw new BadRequestError("No file IDs provided.");

        var files = await db.DriveFiles
            .Where(f => request.FileIds.Contains(f.Id) && f.DriveId == driveId)
            .ToListAsync();

        if (files.Count == 0)
            throw new NotFoundError("No matching files found.");

        if (member.Role == DriveRole.Member)
        {
            var hasOtherUploads = files.Any(f => f.UploaderId != userId);
            if (hasOtherUploads)
                throw new ForbiddenError("Members can only delete their own uploads.");
        }

        var now = DateTime.UtcNow;

        foreach (var file in files)
        {
            file.IsDeleted = true;
            file.DeletedAt = now;
            file.DeletedByUserId = userId;
        }

        await db.SaveChangesAsync();

        return files.Count;
    }
}
