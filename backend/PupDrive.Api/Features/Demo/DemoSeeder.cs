using System.Reflection;
using PupDrive.Domain.Entities;
using PupDrive.Features.Shared.Constants;
using PupDrive.Infrastructure.Data;
using StashPup.Core.Interfaces;

namespace PupDrive.Features.Demo;

public static class DemoSeeder
{
    private static readonly Assembly Assembly = typeof(DemoSeeder).Assembly;

    public static async Task SeedDemoDataAsync(AppDbContext db, User demoUser, DateTime now, IFileStorage storage)
    {
        // Drive 1: My Projects
        var projectsDrive = new Drive
        {
            Name = "My Projects",
            Color = "#3B82F6",
            AllocatedStorageBytes = 2L * 1024 * 1024 * 1024,
            OwnerId = demoUser.Id,
            CreatedAt = now,
            UpdatedAt = now
        };
        var projectsRoot = new DriveFolder
        {
            Name = DomainDefaults.RootFolderName,
            IsRoot = true,
            DriveId = projectsDrive.Id,
            CreatedByUserId = demoUser.Id,
            CreatedAt = now
        };

        // Drive 2: Team Shared
        var teamDrive = new Drive
        {
            Name = "Team Shared",
            Color = "#10B981",
            AllocatedStorageBytes = 1L * 1024 * 1024 * 1024,
            OwnerId = demoUser.Id,
            CreatedAt = now,
            UpdatedAt = now
        };
        var teamRoot = new DriveFolder
        {
            Name = DomainDefaults.RootFolderName,
            IsRoot = true,
            DriveId = teamDrive.Id,
            CreatedByUserId = demoUser.Id,
            CreatedAt = now
        };

        db.Drives.AddRange(projectsDrive, teamDrive);
        db.DriveFolders.AddRange(projectsRoot, teamRoot);

        // Members
        db.DriveMembers.Add(new DriveMember
        {
            UserId = demoUser.Id,
            DriveId = projectsDrive.Id,
            Role = DriveRole.Owner,
            JoinedAt = now
        });
        db.DriveMembers.Add(new DriveMember
        {
            UserId = demoUser.Id,
            DriveId = teamDrive.Id,
            Role = DriveRole.Owner,
            JoinedAt = now
        });

        await db.SaveChangesAsync();

        // Set root folder references
        projectsDrive.RootFolderId = projectsRoot.Id;
        teamDrive.RootFolderId = teamRoot.Id;

        // Child folders for My Projects
        var documentsFolder = new DriveFolder
        {
            Name = "Documents",
            IsRoot = false,
            ParentFolderId = projectsRoot.Id,
            DriveId = projectsDrive.Id,
            CreatedByUserId = demoUser.Id,
            CreatedAt = now
        };
        var photosFolder = new DriveFolder
        {
            Name = "Photos",
            IsRoot = false,
            ParentFolderId = projectsRoot.Id,
            DriveId = projectsDrive.Id,
            CreatedByUserId = demoUser.Id,
            CreatedAt = now
        };
        var downloadsFolder = new DriveFolder
        {
            Name = "Downloads",
            IsRoot = false,
            ParentFolderId = projectsRoot.Id,
            DriveId = projectsDrive.Id,
            CreatedByUserId = demoUser.Id,
            CreatedAt = now
        };

        db.DriveFolders.AddRange(documentsFolder, photosFolder, downloadsFolder);

        // Child folders for Team Shared
        var reportsFolder = new DriveFolder
        {
            Name = "Reports",
            IsRoot = false,
            ParentFolderId = teamRoot.Id,
            DriveId = teamDrive.Id,
            CreatedByUserId = demoUser.Id,
            CreatedAt = now
        };
        var designFolder = new DriveFolder
        {
            Name = "Design Assets",
            IsRoot = false,
            ParentFolderId = teamRoot.Id,
            DriveId = teamDrive.Id,
            CreatedByUserId = demoUser.Id,
            CreatedAt = now
        };

        db.DriveFolders.AddRange(reportsFolder, designFolder);
        await db.SaveChangesAsync();

        // Seed real image files from embedded resources + fake metadata-only files
        var demoFiles = new List<DriveFile>();

        // Real image files (stored via StashPup)
        demoFiles.Add(await CreateRealFileAsync("zebra.jpg", "image/jpeg", photosFolder, projectsDrive, demoUser, now, storage));
        demoFiles.Add(await CreateRealFileAsync("racoon.jpg", "image/jpeg", photosFolder, projectsDrive, demoUser, now, storage));
        demoFiles.Add(await CreateRealFileAsync("monkey.jpg", "image/jpeg", photosFolder, projectsDrive, demoUser, now, storage));
        demoFiles.Add(await CreateRealFileAsync("owl.jpg", "image/jpeg", designFolder, teamDrive, demoUser, now, storage));
        demoFiles.Add(await CreateRealFileAsync("dog.jpg", "image/jpeg", designFolder, teamDrive, demoUser, now, storage));

        // Metadata-only files (no real storage file)
        demoFiles.Add(CreateFakeFile("project-plan.pdf", "application/pdf", 2_516_582, documentsFolder, projectsDrive, demoUser, now));
        demoFiles.Add(CreateFakeFile("meeting-notes.docx", "application/vnd.openxmlformats-officedocument.wordprocessingml.document", 159_744, documentsFolder, projectsDrive, demoUser, now));
        demoFiles.Add(CreateFakeFile("budget.xlsx", "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet", 89_088, documentsFolder, projectsDrive, demoUser, now));
        demoFiles.Add(CreateFakeFile("installer.zip", "application/zip", 52_428_800, downloadsFolder, projectsDrive, demoUser, now));
        demoFiles.Add(CreateFakeFile("readme.txt", "text/plain", 4_096, downloadsFolder, projectsDrive, demoUser, now));
        demoFiles.Add(CreateFakeFile("q4-report.pdf", "application/pdf", 1_048_576, reportsFolder, teamDrive, demoUser, now));
        demoFiles.Add(CreateFakeFile("analytics.csv", "text/csv", 524_288, reportsFolder, teamDrive, demoUser, now));

        db.DriveFiles.AddRange(demoFiles);
        await db.SaveChangesAsync();
    }

    private static async Task<DriveFile> CreateRealFileAsync(
        string fileName, string mimeType,
        DriveFolder folder, Drive drive, User user, DateTime now,
        IFileStorage storage)
    {
        var resourceName = $"PupDrive.Features.Demo.SeedAssets.{fileName}";
        await using var stream = Assembly.GetManifestResourceStream(resourceName)
            ?? throw new InvalidOperationException($"Embedded resource not found: {resourceName}");

        var sizeInBytes = stream.Length;
        var stashResult = await storage.SaveAsync(stream, fileName, folder: $"drive-{drive.Id}/{folder.Id}");

        if (!stashResult.Success)
            throw new InvalidOperationException($"Failed to store demo file {fileName}: {stashResult.ErrorMessage}");

        return new DriveFile
        {
            Name = fileName,
            MimeType = mimeType,
            SizeInBytes = sizeInBytes,
            StorageFileId = stashResult.Data!.Id,
            FolderId = folder.Id,
            DriveId = drive.Id,
            UploaderId = user.Id,
            CreatedAt = now
        };
    }

    private static DriveFile CreateFakeFile(
        string name, string mimeType, long sizeInBytes,
        DriveFolder folder, Drive drive, User user, DateTime now)
    {
        return new DriveFile
        {
            Name = name,
            MimeType = mimeType,
            SizeInBytes = sizeInBytes,
            StorageFileId = Guid.NewGuid(),
            FolderId = folder.Id,
            DriveId = drive.Id,
            UploaderId = user.Id,
            CreatedAt = now
        };
    }
}
