namespace PupDrive.Features.Files.BulkSoftDelete;

public record BulkSoftDeleteRequest(List<Guid> FileIds);
