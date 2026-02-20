using Microsoft.EntityFrameworkCore;
using PupDrive.Domain.Entities;

namespace PupDrive.Infrastructure.Data;

public class AppDbContext : DbContext
{
    public AppDbContext(DbContextOptions<AppDbContext> options)
        : base(options)
    {
    }

    // Pawthorize entities
    public DbSet<User> Users => Set<User>();
    public DbSet<RefreshToken> RefreshTokens => Set<RefreshToken>();
    public DbSet<Token> Tokens => Set<Token>();
    public DbSet<ExternalAuth> ExternalAuths => Set<ExternalAuth>();
    public DbSet<EmailChangeToken> EmailChangeTokens => Set<EmailChangeToken>();

    // PupDrive entities
    public DbSet<Drive> Drives => Set<Drive>();
    public DbSet<DriveFolder> DriveFolders => Set<DriveFolder>();
    public DbSet<DriveFile> DriveFiles => Set<DriveFile>();
    public DbSet<DriveMember> DriveMembers => Set<DriveMember>();
    public DbSet<DriveInvite> DriveInvites => Set<DriveInvite>();
    public DbSet<InviteToken> InviteTokens => Set<InviteToken>();

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        base.OnModelCreating(modelBuilder);

        // Existing Pawthorize config
        modelBuilder.Entity<ExternalAuth>(entity =>
        {
            entity.HasIndex(e => new { e.Provider, e.ProviderUserId }).IsUnique();
            entity.HasIndex(e => new { e.UserId, e.Provider }).IsUnique();

            entity.HasOne(e => e.User)
                .WithMany()
                .HasForeignKey(e => e.UserId)
                .OnDelete(DeleteBehavior.Cascade);
        });

        // User — store Plan as string
        modelBuilder.Entity<User>(entity =>
        {
            entity.Property(e => e.Plan)
                .HasConversion<string>()
                .HasMaxLength(20);
        });

        // Drive
        modelBuilder.Entity<Drive>(entity =>
        {
            entity.HasKey(e => e.Id);
            entity.Property(e => e.Name).HasMaxLength(100).IsRequired();
            entity.Property(e => e.Color).HasMaxLength(7).IsRequired();

            entity.HasOne(e => e.Owner)
                .WithMany()
                .HasForeignKey(e => e.OwnerId)
                .OnDelete(DeleteBehavior.Restrict);

            entity.HasOne(e => e.RootFolder)
                .WithOne()
                .HasForeignKey<Drive>(e => e.RootFolderId)
                .IsRequired(false)
                .OnDelete(DeleteBehavior.Restrict);
        });

        // DriveFolder
        modelBuilder.Entity<DriveFolder>(entity =>
        {
            entity.HasKey(e => e.Id);
            entity.Property(e => e.Name).HasMaxLength(200).IsRequired();
            entity.Property(e => e.Color).HasMaxLength(7).IsRequired();

            entity.HasOne(e => e.Drive)
                .WithMany(d => d.Folders)
                .HasForeignKey(e => e.DriveId)
                .OnDelete(DeleteBehavior.Cascade);

            entity.HasOne(e => e.ParentFolder)
                .WithMany(f => f.ChildFolders)
                .HasForeignKey(e => e.ParentFolderId)
                .OnDelete(DeleteBehavior.Restrict);

            entity.HasOne(e => e.CreatedBy)
                .WithMany(u => u.CreatedFolders)
                .HasForeignKey(e => e.CreatedByUserId)
                .OnDelete(DeleteBehavior.Restrict);

            entity.HasQueryFilter(e => !e.IsDeleted);
        });

        // DriveFile
        modelBuilder.Entity<DriveFile>(entity =>
        {
            entity.HasKey(e => e.Id);
            entity.Property(e => e.Name).HasMaxLength(200).IsRequired();
            entity.Property(e => e.MimeType).HasMaxLength(255).IsRequired();

            entity.HasOne(e => e.Drive)
                .WithMany(d => d.Files)
                .HasForeignKey(e => e.DriveId)
                .OnDelete(DeleteBehavior.Cascade);

            entity.HasOne(e => e.Folder)
                .WithMany(f => f.Files)
                .HasForeignKey(e => e.FolderId)
                .OnDelete(DeleteBehavior.Restrict);

            entity.HasOne(e => e.Uploader)
                .WithMany(u => u.UploadedFiles)
                .HasForeignKey(e => e.UploaderId)
                .OnDelete(DeleteBehavior.Restrict);

            entity.HasQueryFilter(e => !e.IsDeleted);
        });

        // DriveMember
        modelBuilder.Entity<DriveMember>(entity =>
        {
            entity.HasKey(e => e.Id);

            entity.Property(e => e.Role)
                .HasConversion<string>()
                .HasMaxLength(20);

            entity.HasIndex(e => new { e.UserId, e.DriveId }).IsUnique();

            entity.HasOne(e => e.User)
                .WithMany(u => u.DriveMembers)
                .HasForeignKey(e => e.UserId)
                .OnDelete(DeleteBehavior.Cascade);

            entity.HasOne(e => e.Drive)
                .WithMany(d => d.Members)
                .HasForeignKey(e => e.DriveId)
                .OnDelete(DeleteBehavior.Cascade);
        });

        // DriveInvite
        modelBuilder.Entity<DriveInvite>(entity =>
        {
            entity.HasKey(e => e.Id);
            entity.Property(e => e.Token).HasMaxLength(64).IsRequired();
            entity.Property(e => e.InvitedUserEmail).HasMaxLength(256).IsRequired();

            entity.Property(e => e.Role)
                .HasConversion<string>()
                .HasMaxLength(20);

            entity.Property(e => e.Status)
                .HasConversion<string>()
                .HasMaxLength(20);

            entity.HasIndex(e => e.Token).IsUnique();

            entity.HasOne(e => e.Drive)
                .WithMany(d => d.Invites)
                .HasForeignKey(e => e.DriveId)
                .OnDelete(DeleteBehavior.Cascade);

            entity.HasOne(e => e.Inviter)
                .WithMany(u => u.SentInvites)
                .HasForeignKey(e => e.InviterId)
                .OnDelete(DeleteBehavior.Restrict);
        });

        // InviteToken
        modelBuilder.Entity<InviteToken>(entity =>
        {
            entity.HasKey(e => e.Id);
            entity.Property(e => e.Token).HasMaxLength(64).IsRequired();
            entity.Property(e => e.Email).HasMaxLength(256);

            entity.HasIndex(e => e.Token).IsUnique();

            entity.HasOne(e => e.CreatedBy)
                .WithMany()
                .HasForeignKey(e => e.CreatedByUserId)
                .OnDelete(DeleteBehavior.Restrict);
        });
    }
}
