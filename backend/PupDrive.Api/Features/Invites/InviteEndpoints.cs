namespace PupDrive.Features.Invites;

/// <summary>
/// Invites feature endpoint registration.
/// Maps all invite-related endpoints under /api/invite.
/// </summary>
public static class InviteEndpoints
{
    /// <summary>
    /// Registers all invite endpoints.
    /// Called from Program.cs: InviteEndpoints.Map(app);
    /// </summary>
    public static void Map(WebApplication app)
    {
        var authedGroup = app.MapGroup("/api/invite")
            .RequireAuthorization()
            .WithTags("Invites");

        var publicGroup = app.MapGroup("/api/invite")
            .WithTags("Invites");

        // Requires auth
        SendInvite.SendInviteEndpoint.Map(authedGroup);
        AcceptInvite.AcceptInviteEndpoint.Map(authedGroup);
        DeclineInvite.DeclineInviteEndpoint.Map(authedGroup);

        // No auth required
        GetInviteDetails.GetInviteDetailsEndpoint.Map(publicGroup);
    }
}
