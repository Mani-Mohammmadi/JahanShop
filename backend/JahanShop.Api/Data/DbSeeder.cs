using JahanShop.Api.Models;
using Microsoft.EntityFrameworkCore;

namespace JahanShop.Api.Data;

public static class DbSeeder
{
    public static void EnsureSchema(AppDbContext db)
    {
        db.Database.ExecuteSqlRaw("""
            CREATE TABLE IF NOT EXISTS "Users" (
                "Id" INTEGER NOT NULL CONSTRAINT "PK_Users" PRIMARY KEY AUTOINCREMENT,
                "Name" TEXT NOT NULL,
                "Phone" TEXT NOT NULL,
                "CreatedAt" TEXT NOT NULL
            );
            CREATE UNIQUE INDEX IF NOT EXISTS "IX_Users_Phone" ON "Users" ("Phone");
            """);
    }

    public static void Seed(AppDbContext db)
    {
        if (db.Categories.Any()) return;

        var now = DateTime.UtcNow;

        var categories = new[]
        {
            new Category { Name = "جاروبرقی", Slug = "vacuums", Icon = "i-home", Description = "جاروبرقی بی‌سیم، رباتی و کیسه‌دار برای هر نوع کفپوش", SortOrder = 1 },
            new Category { Name = "آشپزخانه", Slug = "kitchen", Icon = "i-cup", Description = "از ایرفرایر تا مایکروویو و کتری برقی", SortOrder = 2 },
            new Category { Name = "شست‌وشو", Slug = "laundry", Icon = "i-washer", Description = "ماشین لباسشویی، ظرفشویی و اتوی بخار", SortOrder = 3 },
            new Category { Name = "تهویه", Slug = "climate", Icon = "i-wind", Description = "تصفیه‌کنندهٔ هوا و پاک‌کننده‌های هوا", SortOrder = 4 },
            new Category { Name = "لوازم کوچک", Slug = "small", Icon = "i-bolt", Description = "اسپرسوساز و لوازم رومیزی کوچک", SortOrder = 5 },
            new Category { Name = "قطعات و متعلقات", Slug = "accessories", Icon = "i-box", Description = "کیسهٔ جاروبرقی، فیلتر هپا و قطعات یدکی", SortOrder = 6 }
        };

        db.Categories.AddRange(categories);
        db.SaveChanges();

        var bySlug = categories.ToDictionary(c => c.Slug, c => c.Id);

        Product P(string name, string slug, string cat, long price, long? oldPrice, double rating, int reviews, int stock, string img, string? badge, bool featured, string? shortDesc = null, string? desc = null) => new()
        {
            Name = name,
            Slug = slug,
            CategoryId = bySlug[cat],
            Price = price,
            OldPrice = oldPrice,
            Rating = rating,
            ReviewsCount = reviews,
            Stock = stock,
            ImageUrl = img,
            Badge = badge,
            IsFeatured = featured,
            ShortDescription = shortDesc,
            Description = desc,
            CreatedAt = now.AddMinutes(-bySlug.Count),
            UpdatedAt = now
        };

        var products = new[]
        {
            P("جاروبرقی بی‌سیم ایرو ۹۰۰", "aero-900", "vacuums", 8_900_000, 10_500_000, 4.9, 412, 12,
                "assets/img/vacuum-stick.svg", "تخفیف", true,
                "جاروبرقی بی‌سیم ۱٫۴ کیلوگرمی با مکش ۱۵۰ وات هوا و سیستم هپا ۱۳ دربسته.",
                "جاروبرقی بی‌سیم ۱٫۴ کیلوگرمی با مکش ۱۵۰ وات هوا و سیستم هپا ۱۳ دربسته؛ هرچه وارد می‌شود، همان‌جا می‌ماند. با هر شارژ ۶۰ دقیقه کار می‌کند و با یک فشار تخلیه می‌شود."),
            P("جاروبرقی رباتی اوربیت R5 با تخلیهٔ خودکار", "orbit-r5", "vacuums", 14_900_000, null, 4.8, 238, 7,
                "assets/img/vacuum-robot.svg", "جدید", true,
                "نقشه‌برداری لیزری، تخلیهٔ خودکار و برنامهٔ هفتگی نظافت."),
            P("جاروبرقی کیسه‌دار ورتکس C3", "vortex-c3", "vacuums", 6_500_000, null, 4.7, 196, 15,
                "assets/img/vacuum-canister.svg", null, false,
                "مکش قوی ۲۲۰۰ وات با مخزن ۴ لیتری و فیلتر هپا قابل شست‌وشو."),
            P("تصفیه‌کنندهٔ هوا پیورایر ۳۰۰", "purifier-300", "climate", 3_900_000, null, 4.8, 174, 20,
                "assets/img/airpurifier.svg", null, true,
                "پوشش تا ۳۵ متر مربع با فیلتر سه‌لایه و نمایشگر کیفیت هوا."),
            P("ایرفرایر ۵٫۵ لیتری کریسپ‌ایر", "crisp-air-55", "kitchen", 2_450_000, null, 4.8, 321, 30,
                "assets/img/airfryer.svg", "پرفروش", true,
                "سرخ‌کردن بدون روغن با سبد ۵٫۵ لیتری و ۸ برنامهٔ آماده."),
            P("اسپرسوساز باریستا مینی", "barista-mini", "small", 6_900_000, null, 4.8, 143, 9,
                "assets/img/espresso.svg", null, true,
                "فشار ۱۵ بار، بخاردهی حرفه‌ای و بدنهٔ فولاد ضدزنگ."),
            P("کتری برقی ۱٫۷ لیتری کتل وان", "kettle-one-17", "kitchen", 890_000, null, 4.7, 508, 45,
                "assets/img/kettle.svg", null, false,
                "جوش سریع در ۴ دقیقه با قطع‌کن خودکار و بدنهٔ دوجداره."),
            P("مخلوط‌کن رومیزی فرش‌پرس", "fresh-press", "kitchen", 1_890_000, 2_290_000, 4.5, 267, 18,
                "assets/img/blender.svg", "تخفیف", false,
                "پارچ ۱٫۵ لیتری شیشه‌ای با تیغهٔ ۶ پر و ۵ سرعت."),
            P("اتوی بخار استیم‌لاین پرو", "steamline-pro", "laundry", 1_250_000, 1_490_000, 4.6, 189, 25,
                "assets/img/iron.svg", "تخفیف", false,
                "بخار ۲۴۰ گرمی و کفی سرامیکی برای پارچه‌های حساس."),
            P("مایکروویو ۲۵ لیتری ایون‌کوک", "evencook-25", "kitchen", 4_100_000, null, 4.6, 132, 11,
                "assets/img/microwave.svg", null, false,
                "گرمایش یکنواخت با فناوری اینورتر و ۱۰ برنامهٔ پخت."),
            P("ماشین لباسشویی ۹ کیلویی واشپرو", "washpro-9", "laundry", 28_500_000, null, 4.7, 96, 5,
                "assets/img/washer.svg", null, true,
                "موتور اینورتر کم‌مصرف با ۱۴ برنامهٔ شست‌وشو و بخار ضدحساسیت."),
            P("ماشین ظرفشویی ۱۴ نفره کویت‌وش", "quietwash-14", "kitchen", 24_900_000, null, 4.7, 78, 6,
                "assets/img/dishwasher.svg", null, false,
                "سطح صدای ۴۲ دسی‌بل با سبد سوم و خشک‌کن حرارتی."),
            P("کیسهٔ جاروبرقی عمومی، بستهٔ ۶ عددی", "vacuum-bags-6", "accessories", 290_000, null, 4.6, 640, 120,
                "assets/img/vacuum-bags.svg", null, false,
                "سازگار با اکثر جاروبرقی‌های کیسه‌دار با پارچهٔ سه‌لایه."),
            P("فیلتر یدکی هپا ۱۳", "hepa-13", "accessories", 450_000, null, 4.8, 355, 80,
                "assets/img/filter-hepa.svg", null, false,
                "فیلتر هپا ۱۳ با راندمان ۹۹٫۹۵٪ برای ذرات تا ۰٫۳ میکرون.")
        };

        foreach (var product in products)
        {
            product.Images.Add(new ProductImage { Url = product.ImageUrl, SortOrder = 0 });
        }

        db.Products.AddRange(products);

        db.SaveChanges();
    }
}
