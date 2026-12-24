using JahanShop.Api.Contracts;
using JahanShop.Api.Data;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace JahanShop.Api.Controllers;

[ApiController]
[Route("api/products")]
public class ProductsController(AppDbContext db) : ControllerBase
{
    [HttpGet]
    public async Task<ActionResult<PagedResult<ProductDto>>> GetAll(
        [FromQuery] string? category,
        [FromQuery] string? q,
        [FromQuery] string? sort,
        [FromQuery] long? maxPrice,
        [FromQuery] bool? inStock,
        [FromQuery] int? page,
        [FromQuery] int? pageSize)
    {
        var query = db.Products
            .AsNoTracking()
            .Include(p => p.Category)
            .Include(p => p.Images)
            .Where(p => p.IsActive && p.Category!.IsActive);

        if (!string.IsNullOrWhiteSpace(category) && category != "all")
            query = query.Where(p => p.Category!.Slug == category);

        if (!string.IsNullOrWhiteSpace(q))
        {
            var term = q.Trim();
            query = query.Where(p =>
                EF.Functions.Like(p.Name, $"%{term}%") ||
                EF.Functions.Like(p.Brand, $"%{term}%") ||
                (p.ShortDescription != null && EF.Functions.Like(p.ShortDescription, $"%{term}%")));
        }

        if (maxPrice is > 0)
            query = query.Where(p => p.Price <= maxPrice);

        if (inStock == true)
            query = query.Where(p => p.Stock > 0);

        query = sort switch
        {
            "price-asc" => query.OrderBy(p => p.Price),
            "price-desc" => query.OrderByDescending(p => p.Price),
            "rating" => query.OrderByDescending(p => p.Rating).ThenByDescending(p => p.ReviewsCount),
            "newest" => query.OrderByDescending(p => p.CreatedAt),
            _ => query.OrderByDescending(p => p.IsFeatured).ThenBy(p => p.Id)
        };

        var currentPage = Math.Max(1, page ?? 1);
        var size = Math.Clamp(pageSize ?? 24, 1, 100);
        var total = await query.CountAsync();
        var items = await query
            .Skip((currentPage - 1) * size)
            .Take(size)
            .ToListAsync();

        return Ok(new PagedResult<ProductDto>(
            items.Select(p => p.ToDto()).ToList(),
            total,
            currentPage,
            size));
    }

    [HttpGet("{slug}")]
    public async Task<ActionResult<ProductDto>> GetBySlug(string slug)
    {
        var product = await db.Products
            .AsNoTracking()
            .Include(p => p.Category)
            .Include(p => p.Images)
            .FirstOrDefaultAsync(p => p.Slug == slug && p.IsActive);

        return product is null
            ? NotFound(new { message = "محصول پیدا نشد." })
            : Ok(product.ToDto());
    }
}
