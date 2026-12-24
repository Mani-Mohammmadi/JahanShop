using JahanShop.Api.Contracts;
using JahanShop.Api.Data;
using JahanShop.Api.Filters;
using JahanShop.Api.Models;
using JahanShop.Api.Services;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace JahanShop.Api.Controllers.Admin;

[ApiController]
[AdminAuth]
[Route("api/admin/products")]
public class AdminProductsController(AppDbContext db) : ControllerBase
{
    [HttpGet]
    public async Task<ActionResult<IEnumerable<ProductDto>>> GetAll([FromQuery] string? q, [FromQuery] int? categoryId)
    {
        var query = db.Products
            .AsNoTracking()
            .Include(p => p.Category)
            .Include(p => p.Images)
            .AsQueryable();

        if (!string.IsNullOrWhiteSpace(q))
        {
            var term = q.Trim();
            query = query.Where(p => EF.Functions.Like(p.Name, $"%{term}%") || EF.Functions.Like(p.Slug, $"%{term}%"));
        }

        if (categoryId is > 0)
            query = query.Where(p => p.CategoryId == categoryId);

        var items = await query.OrderByDescending(p => p.CreatedAt).ThenByDescending(p => p.Id).ToListAsync();
        return Ok(items.Select(p => p.ToDto()));
    }

    [HttpPost]
    public async Task<ActionResult<ProductDto>> Create([FromBody] ProductInput input)
    {
        var errors = Validation.Product(input, db);
        if (errors.Count > 0) return ValidationProblem(new ValidationProblemDetails(errors));

        var images = Validation.NormalizeImages(input.Images, input.ImageUrl);
        var product = new Product
        {
            Name = input.Name!.Trim(),
            CategoryId = input.CategoryId,
            Brand = string.IsNullOrWhiteSpace(input.Brand) ? "جهان‌شاپ" : input.Brand.Trim(),
            Price = input.Price,
            OldPrice = input.OldPrice,
            Rating = Math.Clamp(input.Rating, 0, 5),
            ReviewsCount = Math.Max(0, input.ReviewsCount),
            Stock = Math.Max(0, input.Stock),
            ImageUrl = images.FirstOrDefault() ?? "assets/img/vacuum-stick.svg",
            ShortDescription = Validation.Clean(input.ShortDescription),
            Description = Validation.Clean(input.Description),
            Badge = Validation.Clean(input.Badge),
            IsActive = input.IsActive,
            IsFeatured = input.IsFeatured,
            CreatedAt = DateTime.UtcNow,
            UpdatedAt = DateTime.UtcNow
        };

        product.Slug = Slug.Unique(
            Slug.Create(input.Slug, product.Name),
            s => db.Products.Any(p => p.Slug == s));

        for (var i = 0; i < images.Count; i++)
            product.Images.Add(new ProductImage { Url = images[i], SortOrder = i });

        db.Products.Add(product);
        await db.SaveChangesAsync();

        await db.Entry(product).Reference(p => p.Category).LoadAsync();
        return Created($"/api/products/{Uri.EscapeDataString(product.Slug)}", product.ToDto());
    }

    [HttpPut("{id:int}")]
    public async Task<ActionResult<ProductDto>> Update(int id, [FromBody] ProductInput input)
    {
        var product = await db.Products
            .Include(p => p.Images)
            .Include(p => p.Category)
            .FirstOrDefaultAsync(p => p.Id == id);

        if (product is null) return NotFound(new { message = "محصول پیدا نشد." });

        var errors = Validation.Product(input, db);
        if (errors.Count > 0) return ValidationProblem(new ValidationProblemDetails(errors));

        var images = Validation.NormalizeImages(input.Images, input.ImageUrl);
        var wantedSlug = Slug.Create(input.Slug, input.Name!);
        if (wantedSlug != product.Slug)
        {
            product.Slug = Slug.Unique(wantedSlug, s => db.Products.Any(p => p.Slug == s && p.Id != id));
        }

        product.Name = input.Name!.Trim();
        product.CategoryId = input.CategoryId;
        product.Brand = string.IsNullOrWhiteSpace(input.Brand) ? "جهان‌شاپ" : input.Brand.Trim();
        product.Price = input.Price;
        product.OldPrice = input.OldPrice;
        product.Rating = Math.Clamp(input.Rating, 0, 5);
        product.ReviewsCount = Math.Max(0, input.ReviewsCount);
        product.Stock = Math.Max(0, input.Stock);
        product.ImageUrl = images.FirstOrDefault() ?? product.ImageUrl;
        product.ShortDescription = Validation.Clean(input.ShortDescription);
        product.Description = Validation.Clean(input.Description);
        product.Badge = Validation.Clean(input.Badge);
        product.IsActive = input.IsActive;
        product.IsFeatured = input.IsFeatured;
        product.UpdatedAt = DateTime.UtcNow;

        var oldImages = product.Images.ToList();
        product.Images.Clear();
        db.ProductImages.RemoveRange(oldImages);
        for (var i = 0; i < images.Count; i++)
            product.Images.Add(new ProductImage { Url = images[i], SortOrder = i });

        await db.SaveChangesAsync();
        return Ok(product.ToDto());
    }

    [HttpDelete("{id:int}")]
    public async Task<IActionResult> Delete(int id)
    {
        var product = await db.Products.FindAsync(id);
        if (product is null) return NotFound(new { message = "محصول پیدا نشد." });

        db.Products.Remove(product);
        await db.SaveChangesAsync();
        return NoContent();
    }
}
