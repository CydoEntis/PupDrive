namespace PupDrive.Features.Folders.Models;

public record FileItemResponse(
    Guid Id,
    string Name,
    long SizeInBytes,
    string MimeType,
    Guid StorageFileId,
    Guid FolderId,
    string UploaderId,
    string UploaderName,
    DateTime CreatedAt
);

public record FolderContentsResponse(
    List<FolderResponse> Folders,
    List<FileItemResponse> Files,
    List<BreadcrumbItem> Breadcrumbs,
    string FolderName,
    Guid? ParentFolderId,
    int TotalFolders,
    int TotalFiles
);
