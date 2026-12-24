// Inlines assets/icons.svg into the icon slot of each HTML page so the
// site works from file:// as well as from a web server.
// Idempotent: rewrites the block between the SPRITE markers.
import { readFileSync, writeFileSync, readdirSync } from "node:fs";
import { join } from "node:path";

const root = process.cwd();
const sprite = readFileSync(join(root, "assets", "icons.svg"), "utf8").trim();
const block = `<!--SPRITE-START-->\n${sprite}\n<!--SPRITE-END-->`;

const pages = readdirSync(root).filter((f) => f.endsWith(".html"));
for (const page of pages) {
  const path = join(root, page);
  let html = readFileSync(path, "utf8");
  if (html.includes("<!--SPRITE-START-->")) {
    html = html.replace(/<!--SPRITE-START-->[\s\S]*?<!--SPRITE-END-->/, block);
  } else if (html.includes("<!--SPRITE-->")) {
    html = html.replace("<!--SPRITE-->", block);
  } else {
    continue;
  }
  writeFileSync(path, html);
  console.log("sprite inlined ->", page);
}
