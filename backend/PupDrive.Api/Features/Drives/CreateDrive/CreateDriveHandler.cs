using System.Text.RegularExpressions;
using ErrorHound.BuiltIn;
using Microsoft.EntityFrameworkCore;
using PupDrive.Domain.Entities;
using PupDrive.Features.Drives.Models;
using PupDrive.Features.Shared.Constants;
using PupDrive.Features.Shared.Extensions;
using PupDrive.Infrastructure.Data;

namespace PupDrive.Features.Drives.CreateDrive;

public static class CreateDriveHandler
{
    private const long MinAllocatedBytes = 1_073_741_824; // 1 GB
    private static readonly Regex HexColorRegex = new(@"^#[0-9A-Fa-f]{6}$", RegexOptions.Compiled);

    public static async Task<DriveResponse> ExecuteAsync(
        AppDbContext db,
        HttpContext context,
        CreateDriveRequest request)
    {
        var user = await db.GetCurrentUserAsync(context);

        Validate(request);

        var totalAllocated = await db.Drives
            .Where(d => d.OwnerId == user.Id)
            .SumAsync(d => d.AllocatedStorageBytes);

        var remainingAllocation = user.AccountStorageLimitBytes - totalAllocated;

        if (request.AllocatedStorageBytes > remainingAllocation)
            throw new BadRequestError(
                $"Insufficient storage. You have {remainingAllocation} bytes remaining but requested {request.AllocatedStorageBytes} bytes.");

        await using var transaction = await db.Database.BeginTransactionAsync();

        var drive = new Drive
        {
            Name = request.Name.Trim(),
            Color = request.Color,
            AllocatedStorageBytes = request.AllocatedStorageBytes,
            OwnerId = user.Id
        };

        db.Drives.Add(drive);
        await db.SaveChangesAsync();

        var rootFolder = new DriveFolder
        {
            Name = DomainDefaults.RootFolderName,
            Color = drive.Color,
            IsRoot = true,
            DriveId = drive.Id,
            CreatedByUserId = user.Id
        };

        db.DriveFolders.Add(rootFolder);
        await db.SaveChangesAsync();

        drive.RootFolderId = rootFolder.Id;

        var member = new DriveMember
        {
            UserId = user.Id,
            DriveId = drive.Id,
            Role = DriveRole.Owner,
            LastAccessedAt = DateTime.UtcNow
        };

        db.DriveMembers.Add(member);
        await db.SaveChangesAsync();

        await transaction.CommitAsync();

        var ownerName = string.IsNullOrWhiteSpace(user.Name) ? user.Email : user.Name;

        return new DriveResponse(
            Id: drive.Id,
            Name: drive.Name,
            Color: drive.Color,
            AllocatedStorageBytes: drive.AllocatedStorageBytes,
            UsedStorageBytes: 0,
            RemainingStorageBytes: drive.AllocatedStorageBytes,
            OwnerId: user.Id,
            OwnerName: ownerName,
            RootFolderId: rootFolder.Id,
            MemberCount: 1,
            FileCount: 0,
            CurrentUserRole: DriveRole.Owner.ToString(),
            CreatedAt: drive.CreatedAt,
            UpdatedAt: drive.UpdatedAt);
    }

    private static void Validate(CreateDriveRequest request)
    {
        var validation = new ValidationError();

        if (string.IsNullOrWhiteSpace(request.Name) || request.Name.Trim().Length < 3)
            validation.AddFieldError("Name", "Name must be at least 3 characters.");
        else if (request.Name.Trim().Length > 100)
            validation.AddFieldError("Name", "Name must be at most 100 characters.");

        if (string.IsNullOrWhiteSpace(request.Color) || !HexColorRegex.IsMatch(request.Color))
            validation.AddFieldError("Color", "Color must be a valid hex color (e.g. #8B5CF6).");

        if (request.AllocatedStorageBytes < MinAllocatedBytes)
            validation.AddFieldError("AllocatedStorageBytes", $"Allocated storage must be at least {MinAllocatedBytes} bytes (1 GB).");

        if (validation.FieldErrors.Any())
            throw validation;
    }
}
