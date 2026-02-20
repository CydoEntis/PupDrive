namespace PupDrive.Features.Files.Models;

public record FileResponse(
    Guid Id,
    string Name,
    long SizeInBytes,
    string MimeType,
    Guid DriveId,
    Guid FolderId,
    string UploaderId,
    string UploaderName,
    DateTime CreatedAt);
