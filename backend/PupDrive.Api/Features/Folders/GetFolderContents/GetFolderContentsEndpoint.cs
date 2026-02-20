using PupDrive.Infrastructure.Data;
using SuccessHound.AspNetExtensions;

namespace PupDrive.Features.Folders.GetFolderContents;

public static class GetFolderContentsEndpoint
{
    public static RouteHandlerBuilder Map(RouteGroupBuilder group)
    {
        return group.MapGet("/contents/{parentFolderId:guid?}", async (
            Guid driveId,
            Guid? parentFolderId,
            AppDbContext db,
            HttpContext context,
            string? searchTerm,
            string? sortBy,
            bool? ascending,
            int? page,
            int? pageSize) =>
        {
            var result = await GetFolderContentsHandler.ExecuteAsync(
                driveId, parentFolderId, db, context,
                searchTerm,
                sortBy ?? "name",
                ascending ?? true,
                page ?? 1,
                pageSize ?? 50);
            return result.Ok(context);
        });
    }
}
