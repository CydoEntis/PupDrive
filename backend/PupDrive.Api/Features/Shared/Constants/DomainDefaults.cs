namespace PupDrive.Features.Shared.Constants;

public static class DomainDefaults
{
    public const string DefaultColor = "#8B5CF6";
    public const string RootFolderName = "Root";
    public const string FallbackMimeType = "application/octet-stream";
    public const long MaxFileSizeBytes = 10 * 1024 * 1024; // 10 MB
    public const int InviteExpiryMinutes = 15;
    public static readonly char[] InvalidNameChars = ['/', '\\', ':', '*', '?', '"', '<', '>', '|'];
    public const int TrashRetentionDays = 30;
}
