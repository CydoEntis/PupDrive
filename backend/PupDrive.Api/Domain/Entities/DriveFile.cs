namespace PupDrive.Domain.Entities;

public class DriveFile
{
    public Guid Id { get; set; } = Guid.NewGuid();
    public string Name { get; set; } = string.Empty;
    public long SizeInBytes { get; set; }
    public string MimeType { get; set; } = string.Empty;
    public Guid StorageFileId { get; set; }
    public Guid DriveId { get; set; }
    public Guid FolderId { get; set; }
    public string UploaderId { get; set; } = string.Empty;
    public bool IsDeleted { get; set; }
    public DateTime? DeletedAt { get; set; }
    public string? DeletedByUserId { get; set; }
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;

    // Navigation
    public Drive Drive { get; set; } = null!;
    public DriveFolder Folder { get; set; } = null!;
    public User Uploader { get; set; } = null!;
}
