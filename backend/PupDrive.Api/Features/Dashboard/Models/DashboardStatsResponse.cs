namespace PupDrive.Features.Dashboard.Models;

public record DashboardStatsResponse(
    long TotalStorageUsedBytes,
    long TotalStorageLimitBytes,
    int TotalFiles,
    int TotalDrives,
    int SharedDrives,
    int TotalMembers);
