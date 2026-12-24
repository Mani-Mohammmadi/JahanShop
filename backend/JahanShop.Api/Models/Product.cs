namespace JahanShop.Api.Models;

public class Product
{
    public int Id { get; set; }
    public string Name { get; set; } = "";
    public string Slug { get; set; } = "";
    public int CategoryId { get; set; }
    public Category? Category { get; set; }
    public string Brand { get; set; } = "جهان‌شاپ";
    public long Price { get; set; }
    public long? OldPrice { get; set; }
    public double Rating { get; set; } = 4.5;
    public int ReviewsCount { get; set; }
    public int Stock { get; set; }
    public string ImageUrl { get; set; } = "assets/img/vacuum-stick.svg";
    public string? ShortDescription { get; set; }
    public string? Description { get; set; }
    public string? Badge { get; set; }
    public bool IsActive { get; set; } = true;
    public bool IsFeatured { get; set; }
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    public DateTime UpdatedAt { get; set; } = DateTime.UtcNow;

    public List<ProductImage> Images { get; set; } = new();
}

public class ProductImage
{
    public int Id { get; set; }
    public int ProductId { get; set; }
    public Product? Product { get; set; }
    public string Url { get; set; } = "";
    public int SortOrder { get; set; }
}
