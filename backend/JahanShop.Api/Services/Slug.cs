using System.Text;
using System.Text.RegularExpressions;

namespace JahanShop.Api.Services;

public static partial class Slug
{
    [GeneratedRegex("-+")]
    private static partial Regex MultiDash();

    public static string Create(string? value, string fallback)
    {
        var source = string.IsNullOrWhiteSpace(value) ? fallback : value;
        var sb = new StringBuilder();

        foreach (var ch in source.Trim().ToLowerInvariant())
        {
            if (char.IsLetterOrDigit(ch)) sb.Append(ch);
            else if (ch is ' ' or '-' or '_' or '.' or '/') sb.Append('-');
        }

        var slug = MultiDash().Replace(sb.ToString(), "-").Trim('-');
        return string.IsNullOrEmpty(slug) ? "item-" + Guid.NewGuid().ToString("N")[..6] : slug;
    }

    public static string Unique(string wanted, Func<string, bool> exists)
    {
        if (!exists(wanted)) return wanted;
        for (var i = 2; i < 500; i++)
        {
            var candidate = $"{wanted}-{i}";
            if (!exists(candidate)) return candidate;
        }
        return $"{wanted}-{Guid.NewGuid():N}"[..Math.Min(wanted.Length + 9, 200)];
    }
}
