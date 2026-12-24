using JahanShop.Api.Data;
using JahanShop.Api.Services;
using Microsoft.Data.Sqlite;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.FileProviders;

var builder = WebApplication.CreateBuilder(args);

var contentRoot = builder.Environment.ContentRootPath;
var siteRoot = Path.GetFullPath(Path.Combine(contentRoot, builder.Configuration["SiteRoot"] ?? "../.."));
var dataDir = Path.Combine(contentRoot, "App_Data");
Directory.CreateDirectory(dataDir);

var connectionString = builder.Configuration.GetConnectionString("Default")
    ?? $"Data Source={Path.Combine(dataDir, "jahanshop.db")}";
var sqlite = new SqliteConnectionStringBuilder(connectionString);
if (!Path.IsPathRooted(sqlite.DataSource))
{
    sqlite.DataSource = Path.Combine(contentRoot, sqlite.DataSource);
}
Directory.CreateDirectory(Path.GetDirectoryName(sqlite.DataSource)!);
Directory.CreateDirectory(Path.Combine(siteRoot, "assets", "img", "uploads"));

builder.Services.AddDbContext<AppDbContext>(o => o.UseSqlite(sqlite.ToString()));
builder.Services.AddSingleton<TokenService>();
builder.Services.AddControllers();
builder.Services.AddCors(o => o.AddDefaultPolicy(p => p.AllowAnyOrigin().AllowAnyHeader().AllowAnyMethod()));

var app = builder.Build();

using (var scope = app.Services.CreateScope())
{
    var db = scope.ServiceProvider.GetRequiredService<AppDbContext>();
    db.Database.EnsureCreated();
    DbSeeder.EnsureSchema(db);
    DbSeeder.Seed(db);
}

app.UseCors();

// فایل‌های استاتیک فرانت‌اند (css، js، تصاویر و صفحه‌های html)
app.UseStaticFiles(new StaticFileOptions
{
    FileProvider = new PhysicalFileProvider(siteRoot)
});

// کنترلرهای MVC: HomeController برای / و /admin و کنترلرهای API
app.MapControllers();

app.Run();
