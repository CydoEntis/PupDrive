namespace PupDrive.Domain.Entities;

public class DriveMember
{
    public Guid Id { get; set; } = Guid.NewGuid();
    public string UserId { get; set; } = string.Empty;
    public Guid DriveId { get; set; }
    public DriveRole Role { get; set; }
    public DateTime JoinedAt { get; set; } = DateTime.UtcNow;
    public DateTime? LastAccessedAt { get; set; }

    // Navigation
    public User User { get; set; } = null!;
    public Drive Drive { get; set; } = null!;
}
