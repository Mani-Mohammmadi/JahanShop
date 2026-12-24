using System.Security.Cryptography;
using System.Text;
using System.Text.Json;

namespace JahanShop.Api.Services;

public sealed class TokenService(IConfiguration config)
{
    private readonly byte[] _key = Encoding.UTF8.GetBytes(
        config["Auth:Secret"] ?? "jahanshop-dev-secret-change-me");

    public sealed record TokenPrincipal(string Subject, string Name, string Role);

    private sealed record Payload(string Sub, string Name, string Role, long Exp);

    public string CreateAdmin(string username, string displayName) =>
        Create(username, displayName, "admin");

    public string CreateUser(int userId, string name) =>
        Create(userId.ToString(), name, "user");

    private string Create(string subject, string name, string role)
    {
        var hours = config.GetValue("Auth:TokenHours", 12);
        var payload = new Payload(
            subject,
            name,
            role,
            DateTimeOffset.UtcNow.AddHours(hours).ToUnixTimeSeconds());

        var json = JsonSerializer.SerializeToUtf8Bytes(payload);
        var body = Base64Url(json);
        return body + "." + Base64Url(Sign(body));
    }

    public bool TryValidate(string? token, out TokenPrincipal principal)
    {
        principal = new TokenPrincipal("", "", "");
        if (string.IsNullOrWhiteSpace(token)) return false;

        var parts = token.Split('.');
        if (parts.Length != 2) return false;

        try
        {
            var expected = Base64Url(Sign(parts[0]));
            if (!CryptographicOperations.FixedTimeEquals(
                    Encoding.ASCII.GetBytes(expected),
                    Encoding.ASCII.GetBytes(parts[1])))
                return false;

            var payload = JsonSerializer.Deserialize<Payload>(FromBase64Url(parts[0]));
            if (payload is null) return false;
            if (payload.Exp < DateTimeOffset.UtcNow.ToUnixTimeSeconds()) return false;

            principal = new TokenPrincipal(payload.Sub, payload.Name, payload.Role);
            return true;
        }
        catch
        {
            return false;
        }
    }

    private byte[] Sign(string body) => HMACSHA256.HashData(_key, Encoding.UTF8.GetBytes(body));

    private static string Base64Url(byte[] bytes) =>
        Convert.ToBase64String(bytes).TrimEnd('=').Replace('+', '-').Replace('/', '_');

    private static byte[] FromBase64Url(string value)
    {
        var s = value.Replace('-', '+').Replace('_', '/');
        return Convert.FromBase64String(s.PadRight(s.Length + (4 - s.Length % 4) % 4, '='));
    }
}
