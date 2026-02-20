namespace PupDrive.Features.Drives;

/// <summary>
/// Drives feature endpoint registration.
/// Maps all drive-related endpoints under /api/drives.
/// </summary>
public static class DriveEndpoints
{
    /// <summary>
    /// Registers all drive endpoints.
    /// Called from Program.cs: DriveEndpoints.Map(app);
    /// </summary>
    public static void Map(WebApplication app)
    {
        var group = app.MapGroup("/api/drives")
            .RequireAuthorization()
            .WithTags("Drives");

        // Note: /recent must be registered before /{driveId:guid} to avoid route conflicts
        RecentDrives.RecentDrivesEndpoint.Map(group);
        ListDrives.ListDrivesEndpoint.Map(group);
        CreateDrive.CreateDriveEndpoint.Map(group);
        GetDriveDetails.GetDriveDetailsEndpoint.Map(group);
        UpdateDrive.UpdateDriveEndpoint.Map(group);
        DeleteDrive.DeleteDriveEndpoint.Map(group);
    }
}
