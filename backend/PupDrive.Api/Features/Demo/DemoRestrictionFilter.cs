using System.Security.Claims;
using ErrorHound.BuiltIn;
using Microsoft.EntityFrameworkCore;
using PupDrive.Features.Shared.Constants;
using PupDrive.Infrastructure.Data;

namespace PupDrive.Features.Demo;

public class DemoRestrictionFilter : IEndpointFilter
{
    public async ValueTask<object?> InvokeAsync(
        EndpointFilterInvocationContext context,
        EndpointFilterDelegate next)
    {
        var httpContext = context.HttpContext;
        var userId = httpContext.User.FindFirstValue(ClaimTypes.NameIdentifier);

        if (!string.IsNullOrEmpty(userId))
        {
            var db = httpContext.RequestServices.GetRequiredService<AppDbContext>();
            var isDemoAccount = await db.Users
                .Where(u => u.Id == userId)
                .Select(u => u.IsDemoAccount)
                .FirstOrDefaultAsync();

            if (isDemoAccount)
            {
                throw new ForbiddenError(ErrorMessages.DemoRestricted);
            }
        }

        return await next(context);
    }
}
