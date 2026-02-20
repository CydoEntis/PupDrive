namespace PupDrive.Features.Drives.Models;

public record DriveResponse(
    Guid Id,
    string Name,
    string Color,
    long AllocatedStorageBytes,
    long UsedStorageBytes,
    long RemainingStorageBytes,
    string OwnerId,
    string OwnerName,
    Guid? RootFolderId,
    int MemberCount,
    int FileCount,
    string CurrentUserRole,
    DateTime CreatedAt,
    DateTime UpdatedAt);
