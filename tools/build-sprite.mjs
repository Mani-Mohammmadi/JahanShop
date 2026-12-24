// Builds an inlineable SVG sprite from the icon set in ./tmp/icons.
// Solar icons via Iconify (https://iconify.design) + Simple Icons for brands.
import { readFileSync, writeFileSync, readdirSync, existsSync } from "node:fs";
import { join } from "node:path";

const root = process.cwd();
const srcDir = join(root, "tools", "icons");

const aliases = {
  "cart-large-2-bold": "cart",
  "bag-4-bold": "bag",
  "magnifer-bold": "search",
  "hamburger-menu-bold": "menu",
  "close-circle-bold": "close",
  "heart-bold": "heart",
  "star-bold": "star",
  "alt-arrow-right-bold": "arrow-right",
  "alt-arrow-left-bold": "arrow-left",
  "alt-arrow-down-bold": "chevron-down",
  "delivery-bold": "truck",
  "shield-check-bold": "shield",
  "refresh-circle-bold": "refresh",
  "headphones-round-bold": "support",
  "add-circle-bold": "plus",
  "minus-circle-bold": "minus",
  "trash-bin-trash-bold": "trash",
  "filter-bold": "filter",
  "check-circle-bold": "check",
  "bolt-bold": "bolt",
  "leaf-bold": "leaf",
  "magic-stick-3-bold": "sparkle",
  "home-2-bold": "home",
  "user-circle-bold": "user",
  "phone-calling-bold": "phone",
  "map-point-bold": "pin",
  "letter-bold": "mail",
  "tag-price-bold": "tag",
  "clock-circle-bold": "clock",
  "card-bold": "card",
  "box-bold": "box",
  "cloud-bold": "cloud",
  "wind-bold": "wind",
  "info-circle-bold": "info",
  "share-bold": "share",
  "sun-bold": "sun",
  "moon-bold": "moon",
  "cup-hot-bold": "cup",
  "washing-machine-bold": "washer",
  "fridge-bold": "fridge",
  "sofa-bold": "sofa",
  "sort-from-top-to-bottom-bold": "sort",
  "si-instagram": "instagram",
  "si-telegram": "telegram",
  "si-whatsapp": "whatsapp",
};

const symbols = [];
for (const [file, name] of Object.entries(aliases)) {
  const path = join(srcDir, `${file}.svg`);
  if (!existsSync(path)) {
    console.warn(`missing icon: ${file}`);
    continue;
  }
  const raw = readFileSync(path, "utf8");
  const viewBox = (raw.match(/viewBox="([^"]+)"/) || [, "0 0 24 24"])[1];
  const inner = raw.replace(/^[\s\S]*?<svg[^>]*>/, "").replace(/<\/svg>\s*$/, "").trim();
  symbols.push(`<symbol id="i-${name}" viewBox="${viewBox}">${inner}</symbol>`);
}

const sprite = `<svg width="0" height="0" style="position:absolute" aria-hidden="true" focusable="false" xmlns="http://www.w3.org/2000/svg"><defs>${symbols.join("")}</defs></svg>`;

writeFileSync(join(root, "assets", "icons.svg"), sprite + "\n");
writeFileSync(join(root, "tmp", "sprite.html"), sprite + "\n");
console.log(`sprite built: ${symbols.length} icons`);
