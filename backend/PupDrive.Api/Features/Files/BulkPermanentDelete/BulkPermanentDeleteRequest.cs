namespace PupDrive.Features.Files.BulkPermanentDelete;

public record BulkPermanentDeleteRequest(List<Guid> FileIds);
