namespace PupDrive.Features.Folders.BulkSoftDelete;

public record BulkSoftDeleteRequest(
    List<Guid> FileIds,
    List<Guid> FolderIds
);
