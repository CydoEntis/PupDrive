namespace PupDrive.Features.Shared.Constants;

public static class ErrorMessages
{
    public const string NotDriveMember = "You are not a member of this drive";
    public const string FolderNotFound = "Folder not found";
    public const string FileNotFound = "File not found";
    public const string DriveNotFound = "Drive not found";
    public const string CannotDeleteRootFolder = "Cannot delete the root folder";
    public const string CannotMoveRootFolder = "Cannot move the root folder";
    public const string FolderNameTooLong = "Folder name must be 200 characters or less";
    public const string FolderNameInvalidChars = "Folder name contains invalid characters";
    public const string FileNameTooLong = "File name must be 200 characters or less";
    public const string FileNameInvalidChars = "File name contains invalid characters";
    public const string OwnersAndManagersOnly = "Only owners and managers can perform this action";
    public const string CannotRemoveOwner = "Cannot remove the drive owner";
    public const string AlreadyMember = "This user is already a member of the drive";
    public const string PendingInviteExists = "A pending invite already exists for this email address on this drive";
    public const string InviteNotFound = "Invite not found";
    public const string DemoRestricted = "This action is not available in demo mode";
}
