namespace PupDrive.Features.Members;

/// <summary>
/// Members feature endpoint registration.
/// Maps all member-related endpoints under /api/drives/{driveId}/members.
/// </summary>
public static class MemberEndpoints
{
    /// <summary>
    /// Registers all member endpoints.
    /// Called from Program.cs: MemberEndpoints.Map(app);
    /// </summary>
    public static void Map(WebApplication app)
    {
        var group = app.MapGroup("/api/drives/{driveId:guid}/members")
            .RequireAuthorization()
            .WithTags("Members");

        ListMembers.ListMembersEndpoint.Map(group);
        ChangeRole.ChangeRoleEndpoint.Map(group);
        RemoveMember.RemoveMemberEndpoint.Map(group);
        LeaveDrive.LeaveDriveEndpoint.Map(group);
        BulkLeave.BulkLeaveEndpoint.Map(group);
    }
}
