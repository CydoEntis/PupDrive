using ErrorHound.BuiltIn;
using Microsoft.EntityFrameworkCore;
using PupDrive.Features.Drives.Models;
using PupDrive.Features.Shared.Constants;
using PupDrive.Features.Shared.Extensions;
using PupDrive.Infrastructure.Data;

namespace PupDrive.Features.Drives.GetDriveDetails;

public static class GetDriveDetailsHandler
{
    public static async Task<DriveDetailResponse> ExecuteAsync(
        AppDbContext db,
        HttpContext context,
        Guid driveId)
    {
        var userId = context.GetCurrentUserId();

        var member = await db.DriveMembers
            .FirstOrDefaultAsync(dm => dm.DriveId == driveId && dm.UserId == userId);

        if (member is null)
            throw new NotFoundError("Drive not found or you are not a member.");

        member.LastAccessedAt = DateTime.UtcNow;
        await db.SaveChangesAsync();

        var drive = await db.Drives
            .Include(d => d.Owner)
            .Include(d => d.Members)
            .FirstOrDefaultAsync(d => d.Id == driveId)
            ?? throw new NotFoundError(ErrorMessages.DriveNotFound);

        var files = await db.DriveFiles
            .Where(f => f.DriveId == driveId)
            .Select(f => new { f.MimeType, f.SizeInBytes })
            .ToListAsync();

        var usedStorageBytes = files.Sum(f => f.SizeInBytes);

        var storageBreakdown = new StorageBreakdown(
            Images: files.Where(f => f.MimeType.StartsWith("image/")).Sum(f => f.SizeInBytes),
            Documents: files.Where(f => IsDocument(f.MimeType)).Sum(f => f.SizeInBytes),
            Videos: files.Where(f => f.MimeType.StartsWith("video/")).Sum(f => f.SizeInBytes),
            Audio: files.Where(f => f.MimeType.StartsWith("audio/")).Sum(f => f.SizeInBytes),
            Archives: files.Where(f => IsArchive(f.MimeType)).Sum(f => f.SizeInBytes),
            Code: files.Where(f => IsCode(f.MimeType)).Sum(f => f.SizeInBytes),
            Other: files.Where(f => IsOther(f.MimeType)).Sum(f => f.SizeInBytes));

        var ownerName = string.IsNullOrWhiteSpace(drive.Owner.Name)
            ? drive.Owner.Email
            : drive.Owner.Name;

        return new DriveDetailResponse(
            Id: drive.Id,
            Name: drive.Name,
            Color: drive.Color,
            AllocatedStorageBytes: drive.AllocatedStorageBytes,
            UsedStorageBytes: usedStorageBytes,
            RemainingStorageBytes: drive.AllocatedStorageBytes - usedStorageBytes,
            OwnerId: drive.OwnerId,
            OwnerName: ownerName,
            RootFolderId: drive.RootFolderId,
            MemberCount: drive.Members.Count,
            FileCount: files.Count,
            CurrentUserRole: member.Role.ToString(),
            CreatedAt: drive.CreatedAt,
            UpdatedAt: drive.UpdatedAt,
            StorageBreakdown: storageBreakdown);
    }

    private static bool IsDocument(string mimeType) =>
        mimeType is "application/pdf"
            or "application/msword"
            or "application/vnd.openxmlformats-officedocument.wordprocessingml.document"
            or "application/vnd.ms-excel"
            or "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
            or "application/vnd.ms-powerpoint"
            or "application/vnd.openxmlformats-officedocument.presentationml.presentation"
            or "text/plain"
            or "text/csv"
            or "text/rtf"
            or "application/rtf";

    private static bool IsArchive(string mimeType) =>
        mimeType is "application/zip"
            or "application/x-rar-compressed"
            or "application/x-7z-compressed"
            or "application/gzip"
            or "application/x-tar"
            or "application/x-bzip2";

    private static bool IsCode(string mimeType) =>
        mimeType is "text/html"
            or "text/css"
            or "text/javascript"
            or "application/javascript"
            or "application/json"
            or "application/xml"
            or "text/xml"
            or "application/x-yaml"
            or "text/x-python"
            or "text/x-java-source"
            or "text/x-csharp"
            or "text/x-c"
            or "text/x-c++";

    private static bool IsOther(string mimeType) =>
        !mimeType.StartsWith("image/")
        && !mimeType.StartsWith("video/")
        && !mimeType.StartsWith("audio/")
        && !IsDocument(mimeType)
        && !IsArchive(mimeType)
        && !IsCode(mimeType);
}
