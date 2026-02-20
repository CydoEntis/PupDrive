using PupDrive.Features.Shared.Constants;

namespace PupDrive.Domain.Entities;

public class DriveFolder
{
    public Guid Id { get; set; } = Guid.NewGuid();
    public string Name { get; set; } = string.Empty;
    public string Color { get; set; } = DomainDefaults.DefaultColor;
    public bool IsRoot { get; set; }
    public Guid? ParentFolderId { get; set; }
    public Guid DriveId { get; set; }
    public string CreatedByUserId { get; set; } = string.Empty;
    public bool IsDeleted { get; set; }
    public DateTime? DeletedAt { get; set; }
    public string? DeletedByUserId { get; set; }
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;

    // Navigation
    public Drive Drive { get; set; } = null!;
    public DriveFolder? ParentFolder { get; set; }
    public ICollection<DriveFolder> ChildFolders { get; set; } = new List<DriveFolder>();
    public ICollection<DriveFile> Files { get; set; } = new List<DriveFile>();
    public User CreatedBy { get; set; } = null!;
}
