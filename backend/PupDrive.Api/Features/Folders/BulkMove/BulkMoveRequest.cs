namespace PupDrive.Features.Folders.BulkMove;

public record BulkMoveRequest(
    List<Guid> FileIds,
    List<Guid> FolderIds,
    Guid TargetFolderId
);
