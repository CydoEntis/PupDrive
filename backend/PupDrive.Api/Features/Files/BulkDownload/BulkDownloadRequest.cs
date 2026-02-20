namespace PupDrive.Features.Files.BulkDownload;

public record BulkDownloadRequest(List<Guid> FileIds);
