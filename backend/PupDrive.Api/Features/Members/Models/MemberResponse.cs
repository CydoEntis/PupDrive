namespace PupDrive.Features.Members.Models;

public record MemberResponse(
    Guid Id,
    string UserId,
    string Email,
    string? FirstName,
    string? LastName,
    string? AvatarUrl,
    string Role,
    DateTime JoinedAt,
    DateTime? LastAccessedAt,
    int FileCount);
