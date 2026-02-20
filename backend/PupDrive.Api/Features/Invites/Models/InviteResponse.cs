namespace PupDrive.Features.Invites.Models;

public record InviteResponse(
    Guid Id,
    Guid DriveId,
    string DriveName,
    string DriveColor,
    string InviterEmail,
    string? InviterName,
    string InvitedUserEmail,
    string Role,
    string Status,
    DateTime ExpiresAt,
    DateTime CreatedAt);
