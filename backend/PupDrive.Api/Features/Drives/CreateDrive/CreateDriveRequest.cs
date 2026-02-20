namespace PupDrive.Features.Drives.CreateDrive;

public record CreateDriveRequest(
    string Name,
    string Color,
    long AllocatedStorageBytes);
