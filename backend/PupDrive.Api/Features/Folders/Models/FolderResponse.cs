namespace PupDrive.Features.Folders.Models;

public record FolderResponse(
    Guid Id,
    string Name,
    string Color,
    bool IsRoot,
    Guid? ParentFolderId,
    Guid DriveId,
    string CreatedByUserId,
    DateTime CreatedAt,
    int ItemCount
);
