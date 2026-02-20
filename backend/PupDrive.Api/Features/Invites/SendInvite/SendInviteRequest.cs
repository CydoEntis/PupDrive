using PupDrive.Domain.Entities;

namespace PupDrive.Features.Invites.SendInvite;

public record SendInviteRequest(Guid DriveId, string InvitedUserEmail, DriveRole Role);
