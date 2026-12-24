using JahanShop.Api.Filters;
using Microsoft.AspNetCore.Mvc;

namespace JahanShop.Api.Controllers.Admin;

[ApiController]
[AdminAuth]
[Route("api/admin/uploads")]
public class AdminUploadsController(IWebHostEnvironment env, IConfiguration config) : ControllerBase
{
    private string UploadsDir
    {
        get
        {
            var siteRoot = Path.GetFullPath(Path.Combine(env.ContentRootPath, config["SiteRoot"] ?? "../.."));
            return Path.Combine(siteRoot, "assets", "img", "uploads");
        }
    }

    [HttpPost]
    public async Task<IActionResult> Upload()
    {
        if (!Request.HasFormContentType)
            return BadRequest(new { message = "درخواست باید از نوع form-data باشد." });

        var form = await Request.ReadFormAsync();
        var files = form.Files;
        if (files.Count == 0)
            return BadRequest(new { message = "هیچ فایلی انتخاب نشده است." });

        if (files.Count > 10)
            return BadRequest(new { message = "حداکثر ۱۰ عکس در هر بار آپلود مجاز است." });

        var allowed = new HashSet<string>(StringComparer.OrdinalIgnoreCase)
            { ".png", ".jpg", ".jpeg", ".webp", ".gif", ".svg" };

        var uploadsDir = UploadsDir;
        Directory.CreateDirectory(uploadsDir);

        var urls = new List<string>();
        foreach (var file in files)
        {
            if (file.Length <= 0) continue;
            if (file.Length > 5 * 1024 * 1024)
                return BadRequest(new { message = $"حجم فایل «{file.FileName}» بیشتر از ۵ مگابایت است." });

            var ext = Path.GetExtension(file.FileName);
            if (string.IsNullOrWhiteSpace(ext) || !allowed.Contains(ext))
                return BadRequest(new { message = $"فرمت فایل «{file.FileName}» پشتیبانی نمی‌شود." });

            var fileName = $"{Guid.NewGuid():N}{ext.ToLowerInvariant()}";
            var fullPath = Path.Combine(uploadsDir, fileName);
            await using (var stream = System.IO.File.Create(fullPath))
            {
                await file.CopyToAsync(stream);
            }

            urls.Add($"assets/img/uploads/{fileName}");
        }

        if (urls.Count == 0)
            return BadRequest(new { message = "فایل معتبری انتخاب نشده است." });

        return Ok(new { urls });
    }
}
