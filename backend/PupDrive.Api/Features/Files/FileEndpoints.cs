namespace PupDrive.Features.Files;

/// <summary>
/// Files feature endpoint registration.
/// Maps all file-related endpoints under /api/drives/{driveId}/files.
/// </summary>
public static class FileEndpoints
{
    public static void Map(WebApplication app)
    {
        var group = app.MapGroup("/api/drives/{driveId:guid}/files")
            .RequireAuthorization()
            .WithTags("Files");

        UploadFile.UploadFileEndpoint.Map(group);
        BulkUpload.BulkUploadEndpoint.Map(group);
        GetFileMetadata.GetFileMetadataEndpoint.Map(group);
        DownloadFile.DownloadFileEndpoint.Map(group);
        BulkDownload.BulkDownloadEndpoint.Map(group);
        RenameFile.RenameFileEndpoint.Map(group);
        MoveFile.MoveFileEndpoint.Map(group);
        SoftDeleteFile.SoftDeleteFileEndpoint.Map(group);
        RestoreFile.RestoreFileEndpoint.Map(group);
        PermanentDeleteFile.PermanentDeleteFileEndpoint.Map(group);
        BulkSoftDelete.BulkSoftDeleteEndpoint.Map(group);
        BulkPermanentDelete.BulkPermanentDeleteEndpoint.Map(group);
    }
}
