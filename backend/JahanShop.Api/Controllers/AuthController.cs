using JahanShop.Api.Contracts;
using JahanShop.Api.Services;
using Microsoft.AspNetCore.Mvc;

namespace JahanShop.Api.Controllers;

[ApiController]
[Route("api/auth")]
public class AuthController(IConfiguration config, TokenService tokens) : ControllerBase
{
    [HttpPost("login")]
    public IActionResult Login([FromBody] LoginRequest request)
    {
        var username = config["Admin:Username"] ?? "admin";
        var password = config["Admin:Password"] ?? "Jahan@1404";
        var displayName = config["Admin:DisplayName"] ?? "مدیر جهان‌شاپ";

        if (!string.Equals(request.Username?.Trim(), username, StringComparison.Ordinal) ||
            !string.Equals(request.Password, password, StringComparison.Ordinal))
            return Unauthorized();

        return Ok(new LoginResponse(tokens.CreateAdmin(username, displayName), displayName));
    }
}
