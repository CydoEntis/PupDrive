using System.Text.RegularExpressions;
using ErrorHound.BuiltIn;
using Microsoft.EntityFrameworkCore;
using PupDrive.Domain.Entities;
using PupDrive.Features.Drives.Models;
using PupDrive.Features.Shared.Constants;
using PupDrive.Features.Shared.Extensions;
using PupDrive.Infrastructure.Data;

namespace PupDrive.Features.Drives.UpdateDrive;

public static class UpdateDriveHandler
{
    private static readonly Regex HexColorRegex = new(@"^#[0-9A-Fa-f]{6}$", RegexOptions.Compiled);

    public static async Task<DriveResponse> ExecuteAsync(
        AppDbContext db,
        HttpContext context,
        Guid driveId,
        UpdateDriveRequest request)
    {
        var userId = context.GetCurrentUserId();

        var member = await db.DriveMembers
            .FirstOrDefaultAsync(dm => dm.DriveId == driveId && dm.UserId == userId);

        if (member is null)
            throw new NotFoundError("Drive not found or you are not a member.");

        if (member.Role != DriveRole.Owner && member.Role != DriveRole.Manager)
            throw new ForbiddenError("Only the owner or a manager can update drive settings.");

        Validate(request);

        var drive = await db.Drives
            .Include(d => d.Owner)
            .Include(d => d.Members)
            .FirstOrDefaultAsync(d => d.Id == driveId)
            ?? throw new NotFoundError(ErrorMessages.DriveNotFound);

        if (request.Name is not null)
            drive.Name = request.Name.Trim();

        if (request.Color is not null)
            drive.Color = request.Color;

        drive.UpdatedAt = DateTime.UtcNow;
        await db.SaveChangesAsync();

        var usedStorageBytes = await db.DriveFiles
            .Where(f => f.DriveId == driveId)
            .SumAsync(f => f.SizeInBytes);

        var fileCount = await db.DriveFiles
            .Where(f => f.DriveId == driveId)
            .CountAsync();

        var ownerName = string.IsNullOrWhiteSpace(drive.Owner.Name)
            ? drive.Owner.Email
            : drive.Owner.Name;

        return new DriveResponse(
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
            FileCount: fileCount,
            CurrentUserRole: member.Role.ToString(),
            CreatedAt: drive.CreatedAt,
            UpdatedAt: drive.UpdatedAt);
    }

    private static void Validate(UpdateDriveRequest request)
    {
        var validation = new ValidationError();

        if (request.Name is not null)
        {
            if (string.IsNullOrWhiteSpace(request.Name) || request.Name.Trim().Length < 3)
                validation.AddFieldError("Name", "Name must be at least 3 characters.");
            else if (request.Name.Trim().Length > 100)
                validation.AddFieldError("Name", "Name must be at most 100 characters.");
        }

        if (request.Color is not null && !HexColorRegex.IsMatch(request.Color))
            validation.AddFieldError("Color", "Color must be a valid hex color (e.g. #8B5CF6).");

        if (validation.FieldErrors.Any())
            throw validation;
    }
}
