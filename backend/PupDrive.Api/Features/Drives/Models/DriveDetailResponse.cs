namespace PupDrive.Features.Drives.Models;

public record DriveDetailResponse(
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
    DateTime UpdatedAt,
    StorageBreakdown StorageBreakdown);

public record StorageBreakdown(
    long Images,
    long Documents,
    long Videos,
    long Audio,
    long Archives,
    long Code,
    long Other);
