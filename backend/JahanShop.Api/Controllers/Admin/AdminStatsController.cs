using JahanShop.Api.Contracts;
using JahanShop.Api.Data;
using JahanShop.Api.Filters;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace JahanShop.Api.Controllers.Admin;

[ApiController]
[AdminAuth]
[Route("api/admin/stats")]
public class AdminStatsController(AppDbContext db) : ControllerBase
{
    [HttpGet]
    public async Task<ActionResult<StatsDto>> Get()
    {
        var products = await db.Products
            .AsNoTracking()
            .Include(p => p.Category)
            .Include(p => p.Images)
            .ToListAsync();
        var categories = await db.Categories.CountAsync();

        var recent = products
            .OrderByDescending(p => p.CreatedAt)
            .Take(5)
            .Select(p => p.ToDto())
            .ToList();

        return Ok(new StatsDto(
            categories,
            products.Count,
            products.Count(p => p.IsActive),
            products.Count(p => p.Stock == 0),
            products.Sum(p => p.Price * p.Stock),
            recent));
    }
}
