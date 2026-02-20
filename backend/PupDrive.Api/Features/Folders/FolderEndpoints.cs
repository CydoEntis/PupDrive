namespace PupDrive.Features.Folders;

/// <summary>
/// Folder feature endpoint registration.
/// Maps all folder-related endpoints under /api/drives/{driveId}/folders.
/// </summary>
public static class FolderEndpoints
{
    /// <summary>
    /// Registers all folder endpoints.
    /// Called from Program.cs: FolderEndpoints.Map(app);
    /// </summary>
    public static void Map(WebApplication app)
    {
        var group = app.MapGroup("/api/drives/{driveId:guid}/folders")
            .RequireAuthorization()
            .WithTags("Folders");

        CreateFolder.CreateFolderEndpoint.Map(group);
        UpdateFolder.UpdateFolderEndpoint.Map(group);
        GetFolderContents.GetFolderContentsEndpoint.Map(group);
        MoveFolder.MoveFolderEndpoint.Map(group);
        GetMoveTargets.GetMoveTargetsEndpoint.Map(group);
        DownloadFolderZip.DownloadFolderZipEndpoint.Map(group);
        SoftDeleteFolder.SoftDeleteFolderEndpoint.Map(group);
        PermanentDeleteFolder.PermanentDeleteFolderEndpoint.Map(group);
        RestoreFolder.RestoreFolderEndpoint.Map(group);
        BulkMove.BulkMoveEndpoint.Map(group);
        BulkSoftDelete.BulkSoftDeleteEndpoint.Map(group);
        ListTrash.ListTrashEndpoint.Map(group);
        EmptyTrash.EmptyTrashEndpoint.Map(group);
    }
}
