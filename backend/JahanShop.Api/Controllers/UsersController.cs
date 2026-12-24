using System.Text.RegularExpressions;
using JahanShop.Api.Contracts;
using JahanShop.Api.Data;
using JahanShop.Api.Models;
using JahanShop.Api.Services;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace JahanShop.Api.Controllers;

[ApiController]
[Route("api/users")]
public partial class UsersController(AppDbContext db, TokenService tokens) : ControllerBase
{
    [GeneratedRegex(@"^09\d{9}$")]
    private static partial Regex MobileRegex();

    [HttpPost("auth")]
    public async Task<ActionResult<UserAuthResponse>> Auth([FromBody] UserAuthRequest request)
    {
        var name = request.Name?.Trim();
        var phone = NormalizePhone(request.Phone);

        var errors = new Dictionary<string, string[]>();
        if (string.IsNullOrWhiteSpace(name) || name.Length < 2)
            errors["name"] = new[] { "نام را وارد کنید (حداقل ۲ حرف)." };
        else if (name.Length > 80)
            errors["name"] = new[] { "نام حداکثر ۸۰ کاراکتر باشد." };

        if (!MobileRegex().IsMatch(phone))
            errors["phone"] = new[] { "شماره موبایل معتبر وارد کنید؛ مثلاً 09121234567." };

        if (errors.Count > 0) return ValidationProblem(new ValidationProblemDetails(errors));

        var user = await db.Users.FirstOrDefaultAsync(u => u.Phone == phone);
        if (user is null)
        {
            user = new User { Name = name!, Phone = phone };
            db.Users.Add(user);
            await db.SaveChangesAsync();
        }
        else if (user.Name != name)
        {
            user.Name = name!;
            await db.SaveChangesAsync();
        }

        var dto = new UserDto(user.Id, user.Name, user.Phone);
        return Ok(new UserAuthResponse(tokens.CreateUser(user.Id, user.Name), dto));
    }

    [HttpGet("me")]
    public async Task<ActionResult<UserDto>> Me()
    {
        var header = Request.Headers.Authorization.ToString();
        var token = header.StartsWith("Bearer ", StringComparison.OrdinalIgnoreCase) ? header[7..].Trim() : null;

        if (!tokens.TryValidate(token, out var principal) || principal.Role != "user" ||
            !int.TryParse(principal.Subject, out var userId))
            return Unauthorized(new { message = "ابتدا وارد حساب کاربری شوید." });

        var user = await db.Users.AsNoTracking().FirstOrDefaultAsync(u => u.Id == userId);
        if (user is null) return Unauthorized(new { message = "حساب کاربری پیدا نشد." });

        return Ok(new UserDto(user.Id, user.Name, user.Phone));
    }

    private static string NormalizePhone(string? raw)
    {
        if (string.IsNullOrWhiteSpace(raw)) return "";

        var digits = new System.Text.StringBuilder();
        foreach (var ch in raw.Trim())
        {
            if (ch is >= '۰' and <= '۹') digits.Append((char)('0' + (ch - '۰')));
            else if (ch is >= '٠' and <= '٩') digits.Append((char)('0' + (ch - '٠')));
            else if (ch is >= '0' and <= '9') digits.Append(ch);
        }

        var value = digits.ToString();
        if (value.StartsWith("0098") && value.Length == 14) value = "0" + value[4..];
        else if (value.StartsWith("98") && value.Length == 12) value = "0" + value[2..];
        else if (value.StartsWith("9") && value.Length == 10) value = "0" + value;

        return value;
    }
}
