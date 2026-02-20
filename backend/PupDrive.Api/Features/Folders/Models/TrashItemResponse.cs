namespace PupDrive.Features.Folders.Models;

public record TrashItemResponse(
    Guid Id,
    string Name,
    string Type,
    long? SizeInBytes,
    string? MimeType,
    Guid? ParentFolderId,
    DateTime? DeletedAt,
    DateTime CreatedAt,
    Guid DriveId,
    string DriveName,
    string DeletedByName,
    int ItemCount
);
