namespace PupDrive.Features.Folders.CreateFolder;

public record CreateFolderRequest(
    string Name,
    string? Color,
    Guid? ParentFolderId
);
