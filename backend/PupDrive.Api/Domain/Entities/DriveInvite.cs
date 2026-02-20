namespace PupDrive.Domain.Entities;

public class DriveInvite
{
    public Guid Id { get; set; } = Guid.NewGuid();
    public Guid DriveId { get; set; }
    public string InviterId { get; set; } = string.Empty;
    public string InvitedUserEmail { get; set; } = string.Empty;
    public DriveRole Role { get; set; }
    public string Token { get; set; } = Guid.NewGuid().ToString("N");
    public InviteStatus Status { get; set; } = InviteStatus.Pending;
    public DateTime ExpiresAt { get; set; } = DateTime.UtcNow.AddMinutes(15);
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;

    // Navigation
    public Drive Drive { get; set; } = null!;
    public User Inviter { get; set; } = null!;
}
