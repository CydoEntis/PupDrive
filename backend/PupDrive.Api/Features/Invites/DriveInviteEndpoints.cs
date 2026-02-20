namespace PupDrive.Features.Invites;

/// <summary>
/// Drive-scoped invite endpoint registration.
/// Maps endpoints under /api/drives/{driveId}/invites.
/// </summary>
public static class DriveInviteEndpoints
{
    public static void Map(WebApplication app)
    {
        var group = app.MapGroup("/api/drives/{driveId:guid}/invites")
            .RequireAuthorization()
            .WithTags("Drive Invites");

        ListDriveInvites.ListDriveInvitesEndpoint.Map(group);
        CancelInvite.CancelInviteEndpoint.Map(group);
        ResendInvite.ResendInviteEndpoint.Map(group);
    }
}
