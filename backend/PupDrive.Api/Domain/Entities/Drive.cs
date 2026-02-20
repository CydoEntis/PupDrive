using PupDrive.Features.Shared.Constants;

namespace PupDrive.Domain.Entities;

public class Drive
{
    public Guid Id { get; set; } = Guid.NewGuid();
    public string Name { get; set; } = string.Empty;
    public string Color { get; set; } = DomainDefaults.DefaultColor;
    public long AllocatedStorageBytes { get; set; }
    public string OwnerId { get; set; } = string.Empty;
    public Guid? RootFolderId { get; set; }
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    public DateTime UpdatedAt { get; set; } = DateTime.UtcNow;

    // Navigation
    public User Owner { get; set; } = null!;
    public DriveFolder? RootFolder { get; set; }
    public ICollection<DriveMember> Members { get; set; } = new List<DriveMember>();
    public ICollection<DriveFile> Files { get; set; } = new List<DriveFile>();
    public ICollection<DriveFolder> Folders { get; set; } = new List<DriveFolder>();
    public ICollection<DriveInvite> Invites { get; set; } = new List<DriveInvite>();
}
