using JahanShop.Api.Contracts;
using JahanShop.Api.Data;

namespace JahanShop.Api.Services;

public static class Validation
{
    public static string? Clean(string? value) => string.IsNullOrWhiteSpace(value) ? null : value.Trim();

    public static Dictionary<string, string[]> Category(CategoryInput input)
    {
        var errors = new Dictionary<string, string[]>();
        if (string.IsNullOrWhiteSpace(input.Name))
            errors["name"] = new[] { "نام دسته‌بندی را وارد کنید." };
        else if (input.Name.Trim().Length > 120)
            errors["name"] = new[] { "نام دسته‌بندی حداکثر ۱۲۰ کاراکتر باشد." };
        return errors;
    }

    public static Dictionary<string, string[]> Product(ProductInput input, AppDbContext db)
    {
        var errors = new Dictionary<string, string[]>();
        if (string.IsNullOrWhiteSpace(input.Name))
            errors["name"] = new[] { "نام محصول را وارد کنید." };
        else if (input.Name.Trim().Length > 200)
            errors["name"] = new[] { "نام محصول حداکثر ۲۰۰ کاراکتر باشد." };

        if (input.Price < 0)
            errors["price"] = new[] { "قیمت نمی‌تواند منفی باشد." };

        if (input.OldPrice is < 0)
            errors["oldPrice"] = new[] { "قیمت قبلی نمی‌تواند منفی باشد." };

        if (input.CategoryId <= 0 || !db.Categories.Any(c => c.Id == input.CategoryId))
            errors["categoryId"] = new[] { "دسته‌بندی معتبر انتخاب کنید." };

        return errors;
    }

    public static List<string> NormalizeImages(IReadOnlyList<string>? images, string? fallback)
    {
        var list = (images ?? Array.Empty<string>())
            .Select(x => x?.Trim())
            .Where(x => !string.IsNullOrWhiteSpace(x))
            .Select(x => x!)
            .Distinct()
            .Take(10)
            .ToList();

        if (list.Count == 0 && !string.IsNullOrWhiteSpace(fallback))
            list.Add(fallback.Trim());

        return list;
    }
}
