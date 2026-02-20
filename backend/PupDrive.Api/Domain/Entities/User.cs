using System.ComponentModel.DataAnnotations.Schema;
using Pawthorize.Abstractions;

namespace PupDrive.Domain.Entities;

/// <summary>
/// User entity - represents an application user.
/// 
/// CUSTOMIZATION:
/// - Add custom fields (e.g., PhoneNumber, DateOfBirth, Bio)
/// - Modify AdditionalClaims to include fields in JWT tokens
/// - Keep IAuthenticatedUser interface implementation intact
/// - Create migration after making changes
/// 
/// PROFILE DATA:
/// - firstName, lastName, avatarUrl are fetched via GET /api/profile
/// - Not included in /api/auth/me (use profile endpoint instead)
/// </summary>
public class User : IAuthenticatedUser
{
    // ===================================
    // CORE IDENTITY FIELDS (Required by Pawthorize)
    // ===================================
    
    public string Id { get; set; } = Guid.NewGuid().ToString();
    public string Email { get; set; } = string.Empty;
    public string PasswordHash { get; set; } = string.Empty;
    
    // ===================================
    // PROFILE FIELDS (Customizable)
    // ===================================
    // Add your own profile fields here
    
    public string? FirstName { get; set; }
    public string? LastName { get; set; }
    
    // PupDrive-specific fields
    public SubscriptionPlan Plan { get; set; } = SubscriptionPlan.Free;
    public long AccountStorageLimitBytes { get; set; } = SubscriptionPlan.Free.ToStorageBytes();
    public bool IsDemoAccount { get; set; }
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    public DateTime UpdatedAt { get; set; } = DateTime.UtcNow;

    // Navigation properties
    public ICollection<DriveMember> DriveMembers { get; set; } = new List<DriveMember>();
    public ICollection<DriveFile> UploadedFiles { get; set; } = new List<DriveFile>();
    public ICollection<DriveFolder> CreatedFolders { get; set; } = new List<DriveFolder>();
    public ICollection<DriveInvite> SentInvites { get; set; } = new List<DriveInvite>();
    
    // ===================================
    // AVATAR FIELDS
    // ===================================
    
    /// <summary>
    /// ID of uploaded avatar file (local storage).
    /// Used to delete file when user updates/deletes avatar.
    /// </summary>
    public Guid? AvatarFileId { get; set; }
    
    /// <summary>
    /// URL to avatar image (local path or external URL).
    /// - Local uploads: /avatars/{guid}.ext
    /// - OAuth avatars: Could be external URL (not currently implemented)
    /// </summary>
    public string? AvatarUrl { get; set; }

    // ===================================
    // COMPUTED PROPERTIES
    // ===================================
    
    /// <summary>
    /// Full name computed from FirstName and LastName.
    /// Not stored in database ([NotMapped]).
    /// Used by Pawthorize for display purposes.
    /// </summary>
    [NotMapped]
    public string? Name => string.IsNullOrWhiteSpace(FirstName) && string.IsNullOrWhiteSpace(LastName)
        ? null
        : $"{FirstName} {LastName}".Trim();

    // ===================================
    // AUTHORIZATION FIELDS (Required by Pawthorize)
    // ===================================
    
    /// <summary>
    /// User roles (e.g., "User", "Admin", "Moderator").
    /// Used for role-based authorization.
    /// </summary>
    public IList<string> Roles { get; set; } = new List<string>();
    IEnumerable<string> IAuthenticatedUser.Roles => Roles;

    /// <summary>
    /// Additional claims to include in JWT tokens.
    /// 
    /// CUSTOMIZATION:
    /// - Return dictionary with custom claims to include in tokens
    /// - For profile data, use GET /api/profile instead (cleaner separation)
    /// - Example: new Dictionary { ["subscription"] = "premium" }
    /// </summary>
    public IDictionary<string, string>? AdditionalClaims => null;

    // ===================================
    // SECURITY FIELDS (Required by Pawthorize)
    // ===================================
    
    public bool IsEmailVerified { get; set; }
    public bool IsLocked { get; set; }
    public DateTime? LockedUntil { get; set; }

    /// <summary>
    /// Counter for failed login attempts.
    /// Reset to 0 on successful login.
    /// Used for account lockout protection.
    /// </summary>
    public int FailedLoginAttempts { get; set; } = 0;
    
    /// <summary>
    /// Timestamp when account lockout expires.
    /// If null or in the past, account is not locked.
    /// </summary>
    public DateTime? LockoutEnd { get; set; }
}