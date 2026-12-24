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
[Route("api/admin/categories")]
public class AdminCategoriesController(AppDbContext db) : ControllerBase
{
    [HttpGet]
    public async Task<ActionResult<IEnumerable<CategoryDto>>> GetAll()
    {
        var items = await db.Categories
            .AsNoTracking()
            .Include(c => c.Products)
            .OrderBy(c => c.SortOrder)
            .ThenBy(c => c.Id)
            .ToListAsync();

        return Ok(items.Select(c => c.ToDto()));
    }

    [HttpPost]
    public async Task<ActionResult<CategoryDto>> Create([FromBody] CategoryInput input)
    {
        var errors = Validation.Category(input);
        if (errors.Count > 0) return ValidationProblem(new ValidationProblemDetails(errors));

        var name = input.Name!.Trim();
        var slug = Slug.Unique(
            Slug.Create(input.Slug, name),
            s => db.Categories.Any(c => c.Slug == s));

        var category = new Category
        {
            Name = name,
            Slug = slug,
            Description = Validation.Clean(input.Description),
            Icon = string.IsNullOrWhiteSpace(input.Icon) ? "i-grid" : input.Icon.Trim(),
            ImageUrl = Validation.Clean(input.ImageUrl),
            SortOrder = input.SortOrder,
            IsActive = input.IsActive
        };

        db.Categories.Add(category);
        await db.SaveChangesAsync();

        category.Products = new List<Product>();
        return Created($"/api/categories/{category.Id}", category.ToDto());
    }

    [HttpPut("{id:int}")]
    public async Task<ActionResult<CategoryDto>> Update(int id, [FromBody] CategoryInput input)
    {
        var category = await db.Categories.Include(c => c.Products).FirstOrDefaultAsync(c => c.Id == id);
        if (category is null) return NotFound(new { message = "دسته‌بندی پیدا نشد." });

        var errors = Validation.Category(input);
        if (errors.Count > 0) return ValidationProblem(new ValidationProblemDetails(errors));

        var name = input.Name!.Trim();
        var wantedSlug = Slug.Create(input.Slug, name);
        if (wantedSlug != category.Slug)
        {
            category.Slug = Slug.Unique(wantedSlug, s => db.Categories.Any(c => c.Slug == s && c.Id != id));
        }

        category.Name = name;
        category.Description = Validation.Clean(input.Description);
        category.Icon = string.IsNullOrWhiteSpace(input.Icon) ? category.Icon : input.Icon.Trim();
        category.ImageUrl = Validation.Clean(input.ImageUrl);
        category.SortOrder = input.SortOrder;
        category.IsActive = input.IsActive;

        await db.SaveChangesAsync();
        return Ok(category.ToDto());
    }

    [HttpDelete("{id:int}")]
    public async Task<IActionResult> Delete(int id)
    {
        var category = await db.Categories.Include(c => c.Products).FirstOrDefaultAsync(c => c.Id == id);
        if (category is null) return NotFound(new { message = "دسته‌بندی پیدا نشد." });

        if (category.Products.Count > 0)
            return Conflict(new
            {
                message = "این دسته‌بندی محصول دارد. ابتدا محصولات آن را حذف یا به دستهٔ دیگری منتقل کنید."
            });

        db.Categories.Remove(category);
        await db.SaveChangesAsync();
        return NoContent();
    }
}
