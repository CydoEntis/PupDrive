using ErrorHound.BuiltIn;
using Microsoft.EntityFrameworkCore;
using PupDrive.Domain.Entities;
using PupDrive.Features.Shared.Extensions;
using PupDrive.Infrastructure.Data;

namespace PupDrive.Features.Admin.UpdateUserPlan;

/// <summary>
/// Handler for UpdateUserPlan operation.
/// Contains business logic for updating a user's subscription plan.
/// </summary>
public static class UpdateUserPlanHandler
{
    public static async Task ExecuteAsync(AppDbContext db, string userId, UpdateUserPlanRequest request)
    {
        if (!Enum.TryParse<SubscriptionPlan>(request.Plan, ignoreCase: true, out var newPlan))
            throw new BadRequestError($"Invalid plan: {request.Plan}. Valid plans are: Free, Mini, Standard, Max");

        var user = await db.GetUserByIdAsync(userId);

        var currentStorageUsed = await db.DriveFiles
            .Where(f => f.Uploader.Id == userId)
            .SumAsync(f => f.SizeInBytes);

        var newStorageLimit = newPlan.ToStorageBytes();

        if (newStorageLimit < currentStorageUsed)
            throw new BadRequestError(
                $"Cannot downgrade to {newPlan}. User is currently using {currentStorageUsed} bytes " +
                $"which exceeds the {newPlan} limit of {newStorageLimit} bytes");

        user.Plan = newPlan;
        user.AccountStorageLimitBytes = newStorageLimit;
        user.UpdatedAt = DateTime.UtcNow;
        await db.SaveChangesAsync();
    }
}
