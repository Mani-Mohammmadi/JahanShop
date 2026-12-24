using JahanShop.Api.Models;

namespace JahanShop.Api.Contracts;

public record LoginRequest(string? Username, string? Password);
public record LoginResponse(string Token, string DisplayName);

public record UserAuthRequest(string? Name, string? Phone);
public record UserDto(int Id, string Name, string Phone);
public record UserAuthResponse(string Token, UserDto User);

public record CategoryDto(
    int Id,
    string Name,
    string Slug,
    string? Description,
    string Icon,
    string? ImageUrl,
    int SortOrder,
    bool IsActive,
    int ProductCount);

public record CategoryInput(
    string? Name,
    string? Slug,
    string? Description,
    string? Icon,
    string? ImageUrl,
    int SortOrder,
    bool IsActive);

public record ProductDto(
    int Id,
    string Name,
    string Slug,
    int CategoryId,
    string CategoryName,
    string CategorySlug,
    string Brand,
    long Price,
    long? OldPrice,
    double Rating,
    int ReviewsCount,
    int Stock,
    string ImageUrl,
    string? ShortDescription,
    string? Description,
    string? Badge,
    bool IsActive,
    bool IsFeatured,
    string CreatedAt,
    IReadOnlyList<string> Images);

public record ProductInput(
    string? Name,
    string? Slug,
    int CategoryId,
    string? Brand,
    long Price,
    long? OldPrice,
    double Rating,
    int ReviewsCount,
    int Stock,
    string? ImageUrl,
    string? ShortDescription,
    string? Description,
    string? Badge,
    bool IsActive,
    bool IsFeatured,
    IReadOnlyList<string>? Images);

public record PagedResult<T>(IReadOnlyList<T> Items, int Total, int Page, int PageSize);

public record StatsDto(
    int CategoryCount,
    int ProductCount,
    int ActiveProductCount,
    int OutOfStockCount,
    long InventoryValue,
    IReadOnlyList<ProductDto> RecentProducts);

public static class DtoMap
{
    public static CategoryDto ToDto(this Category c) => new(
        c.Id,
        c.Name,
        c.Slug,
        c.Description,
        c.Icon,
        c.ImageUrl,
        c.SortOrder,
        c.IsActive,
        c.Products?.Count ?? 0);

    public static ProductDto ToDto(this Product p) => new(
        p.Id,
        p.Name,
        p.Slug,
        p.CategoryId,
        p.Category?.Name ?? "",
        p.Category?.Slug ?? "",
        p.Brand,
        p.Price,
        p.OldPrice,
        p.Rating,
        p.ReviewsCount,
        p.Stock,
        p.ImageUrl,
        p.ShortDescription,
        p.Description,
        p.Badge,
        p.IsActive,
        p.IsFeatured,
        p.CreatedAt.ToString("o"),
        p.Images.OrderBy(i => i.SortOrder).Select(i => i.Url).ToList());
}
