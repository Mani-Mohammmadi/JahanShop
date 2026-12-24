using Microsoft.AspNetCore.Mvc;

namespace JahanShop.Api.Controllers;

public class HomeController(IWebHostEnvironment env, IConfiguration config) : Controller
{
    private string SiteRoot => Path.GetFullPath(
        Path.Combine(env.ContentRootPath, config["SiteRoot"] ?? "../.."));

    [HttpGet("/")]
    public IActionResult Index() =>
        PhysicalFile(Path.Combine(SiteRoot, "index.html"), "text/html; charset=utf-8");

    [HttpGet("/admin")]
    public IActionResult Admin()
    {
        if (Request.Path.Value?.EndsWith('/') == true) return Redirect("/admin");
        return PhysicalFile(Path.Combine(SiteRoot, "admin.html"), "text/html; charset=utf-8");
    }
}
