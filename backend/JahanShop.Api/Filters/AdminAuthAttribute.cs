using JahanShop.Api.Services;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.Mvc.Filters;

namespace JahanShop.Api.Filters;

[AttributeUsage(AttributeTargets.Class | AttributeTargets.Method)]
public sealed class AdminAuthAttribute : Attribute, IAuthorizationFilter
{
    public void OnAuthorization(AuthorizationFilterContext context)
    {
        var tokens = context.HttpContext.RequestServices.GetRequiredService<TokenService>();
        var header = context.HttpContext.Request.Headers.Authorization.ToString();
        var token = header.StartsWith("Bearer ", StringComparison.OrdinalIgnoreCase) ? header[7..].Trim() : null;

        if (tokens.TryValidate(token, out var principal) && principal.Role == "admin") return;

        context.Result = new ObjectResult(new { message = "نشست شما منقضی شده است. دوباره وارد شوید." })
        {
            StatusCode = StatusCodes.Status401Unauthorized
        };
    }
}
