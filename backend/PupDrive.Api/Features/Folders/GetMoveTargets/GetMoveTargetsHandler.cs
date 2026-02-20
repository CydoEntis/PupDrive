using ErrorHound.BuiltIn;
using Microsoft.EntityFrameworkCore;
using PupDrive.Features.Folders.Models;
using PupDrive.Features.Shared.Constants;
using PupDrive.Features.Shared.Extensions;
using PupDrive.Infrastructure.Data;

namespace PupDrive.Features.Folders.GetMoveTargets;

public static class GetMoveTargetsHandler
{
    public static async Task<List<FolderResponse>> ExecuteAsync(
        Guid driveId,
        Guid? excludeFolderId,
        AppDbContext db,
        HttpContext context)
    {
        var userId = context.GetCurrentUserId();

        var member = await db.DriveMembers
            .FirstOrDefaultAsync(m => m.DriveId == driveId && m.UserId == userId);

        if (member is null)
            throw new ForbiddenError(ErrorMessages.NotDriveMember);

        // Get all folders in the drive
        var allFolders = await db.DriveFolders
            .Where(f => f.DriveId == driveId)
            .Select(f => new { f.Id, f.Name, f.Color, f.IsRoot, f.ParentFolderId, f.DriveId, f.CreatedByUserId, f.CreatedAt })
            .ToListAsync();

        // If no exclusion needed, return all
        if (!excludeFolderId.HasValue)
        {
            return allFolders.Select(f => new FolderResponse(
                f.Id, f.Name, f.Color, f.IsRoot, f.ParentFolderId,
                f.DriveId, f.CreatedByUserId, f.CreatedAt, 0)).ToList();
        }

        // Build set of excluded IDs (the folder itself + all descendants)
        var excludedIds = new HashSet<Guid> { excludeFolderId.Value };
        var childrenByParent = allFolders
            .Where(f => f.ParentFolderId.HasValue)
            .GroupBy(f => f.ParentFolderId!.Value)
            .ToDictionary(g => g.Key, g => g.Select(f => f.Id).ToList());

        CollectDescendants(excludeFolderId.Value, childrenByParent, excludedIds);

        return allFolders
            .Where(f => !excludedIds.Contains(f.Id))
            .Select(f => new FolderResponse(
                f.Id, f.Name, f.Color, f.IsRoot, f.ParentFolderId,
                f.DriveId, f.CreatedByUserId, f.CreatedAt, 0))
            .ToList();
    }

    private static void CollectDescendants(
        Guid parentId,
        Dictionary<Guid, List<Guid>> childrenByParent,
        HashSet<Guid> excludedIds)
    {
        if (!childrenByParent.TryGetValue(parentId, out var children))
            return;

        foreach (var childId in children)
        {
            if (excludedIds.Add(childId))
            {
                CollectDescendants(childId, childrenByParent, excludedIds);
            }
        }
    }
}
