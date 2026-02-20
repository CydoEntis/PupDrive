namespace PupDrive.Features.Invites.Models;

public record DriveInviteResponse(
    Guid Id,
    string InvitedUserEmail,
    string InviterEmail,
    string? InviterName,
    string Role,
    string Status,
    DateTime ExpiresAt,
    DateTime CreatedAt);
