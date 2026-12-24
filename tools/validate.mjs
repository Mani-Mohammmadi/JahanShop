// Lightweight sanity checks: every icon reference resolves, every local
// asset exists, product cards carry filter data, and no obvious copy issues.
import { readFileSync, existsSync, readdirSync } from "node:fs";
import { join } from "node:path";

const root = process.cwd();
const pages = readdirSync(root).filter((f) => f.endsWith(".html"));
const sprite = readFileSync(join(root, "assets", "icons.svg"), "utf8");
const ids = new Set([...sprite.matchAll(/id="([^"]+)"/g)].map((m) => m[1]));

let errors = 0;
const fail = (msg) => { console.log("  FAIL " + msg); errors++; };

for (const page of pages) {
  const html = readFileSync(join(root, page), "utf8");
  console.log("\n" + page);

  // icon refs
  const refs = [...html.matchAll(/href="(?:assets\/icons\.svg)?#(i-[a-z0-9-]+)"/g)].map((m) => m[1]);
  const missing = [...new Set(refs)].filter((r) => !ids.has(r));
  if (missing.length) fail("missing icons: " + missing.join(", "));
  else console.log("  ok   " + new Set(refs).size + " icon refs resolve");

  // local asset refs
  const assets = [...html.matchAll(/(?:src|href)="(assets\/[^"]+)"/g)].map((m) => m[1].split("#")[0]);
  const badAssets = [...new Set(assets)].filter((a) => !existsSync(join(root, a)));
  if (badAssets.length) fail("missing assets: " + badAssets.join(", "));
  else console.log("  ok   " + new Set(assets).size + " local assets exist");

  // dangling internal page links
  const links = [...html.matchAll(/href="([a-z0-9-]+\.html)[^"]*"/g)].map((m) => m[1]);
  const badPages = [...new Set(links)].filter((l) => !existsSync(join(root, l)));
  if (badPages.length) fail("missing pages: " + badPages.join(", "));

  // accessibility basics
  if (!/<html lang=/.test(html)) fail("html lang missing");
  if (!/<main\b[^>]*id="(?:main|adm-main)"/.test(html)) fail("main landmark missing");
  const imgs = [...html.matchAll(/<img\b[^>]*>/g)].map((m) => m[0]);
  const noAlt = imgs.filter((i) => !/\balt=/.test(i));
  if (noAlt.length) fail(noAlt.length + " img without alt");
  const btns = [...html.matchAll(/<button\b[^>]*>([\s\S]*?)<\/button>/g)];
  const unlabeled = btns.filter((b) => {
    const t = b[1].replace(/<[^>]+>/g, "").trim();
    return !t && !/aria-label=/.test(b[0]) && !/sr-only/.test(b[1]);
  });
  if (unlabeled.length) fail(unlabeled.length + " button(s) with no text or aria-label");

  // cards have filter data
  const cards = [...html.matchAll(/<article class="pcard"([^>]*)>/g)];
  if (/data-shop-grid/.test(html)) {
    const missingData = cards.filter((c) => !/data-price=/.test(c[1]) || !/data-cat=/.test(c[1]));
    if (missingData.length) fail(missingData.length + " shop card(s) missing data-price/data-cat");
  }

  // em dash check in visible copy
  if (/[\u2014]/.test(html.replace(/<svg[\s\S]*?<\/svg>/g, ""))) fail("em dash present in markup");
}

console.log("\n" + (errors ? errors + " problem(s) found" : "All checks passed"));
process.exit(errors ? 1 : 0);
