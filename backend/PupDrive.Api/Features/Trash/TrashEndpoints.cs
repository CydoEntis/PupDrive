namespace PupDrive.Features.Trash;

public static class TrashEndpoints
{
    public static void Map(WebApplication app)
    {
        var group = app.MapGroup("/api/trash")
            .RequireAuthorization()
            .WithTags("Trash");

        ListAllTrash.ListAllTrashEndpoint.Map(group);
    }
}
