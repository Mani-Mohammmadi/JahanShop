// Generates the product illustration set as standalone SVGs.
// One consistent visual language: soft steel / graphite gradients + a single teal accent.
import { writeFileSync, mkdirSync } from "node:fs";
import { join } from "node:path";

const OUT = join(process.cwd(), "assets", "img");
mkdirSync(OUT, { recursive: true });

const DEFS = `<defs>
<linearGradient id="steel" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#F5F8FB"/><stop offset="1" stop-color="#C7D0DA"/></linearGradient>
<linearGradient id="steel2" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#E6EBF1"/><stop offset="1" stop-color="#B4BEC9"/></linearGradient>
<linearGradient id="graphite" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3D4650"/><stop offset="1" stop-color="#1A2028"/></linearGradient>
<linearGradient id="accent" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#1FC0AB"/><stop offset="1" stop-color="#0B7A68"/></linearGradient>
<linearGradient id="glass" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#EEF4F9"/><stop offset="1" stop-color="#C0CBD7"/></linearGradient>
<radialGradient id="sh"><stop offset="0" stop-color="#0F172A" stop-opacity=".26"/><stop offset="1" stop-color="#0F172A" stop-opacity="0"/></radialGradient>
</defs>`;

const shadow = (cx = 240, cy = 414, rx = 118, ry = 16) =>
  `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="url(#sh)"/>`;

const wrap = (body) =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 480 480" width="480" height="480" fill="none" role="img">${DEFS}${body}</svg>\n`;

const art = {};

art["vacuum-stick"] = wrap(`
${shadow(240, 416, 110, 15)}
<rect x="212" y="44" width="56" height="26" rx="13" fill="url(#graphite)"/>
<rect x="232" y="62" width="16" height="30" rx="8" fill="url(#graphite)"/>
<rect x="200" y="86" width="80" height="72" rx="28" fill="url(#graphite)"/>
<rect x="200" y="128" width="80" height="9" rx="4.5" fill="url(#accent)"/>
<rect x="236" y="98" width="8" height="26" rx="4" fill="url(#accent)" opacity=".75"/>
<rect x="204" y="152" width="72" height="72" rx="18" fill="url(#glass)" stroke="#A6B1BD" stroke-opacity=".5"/>
<rect x="210" y="188" width="60" height="30" rx="12" fill="url(#accent)" opacity=".8"/>
<rect x="231" y="212" width="18" height="176" rx="9" fill="url(#steel2)"/>
<rect x="150" y="384" width="180" height="28" rx="14" fill="url(#graphite)"/>
<rect x="150" y="384" width="180" height="7" rx="3.5" fill="url(#accent)" opacity=".9"/>
<circle cx="168" cy="404" r="6" fill="url(#steel2)"/>
<circle cx="312" cy="404" r="6" fill="url(#steel2)"/>`);

art["vacuum-robot"] = wrap(`
${shadow(240, 356, 148, 24)}
<circle cx="240" cy="284" r="118" fill="url(#graphite)"/>
<circle cx="240" cy="284" r="104" fill="none" stroke="url(#accent)" stroke-width="7"/>
<circle cx="240" cy="284" r="96" fill="url(#steel)"/>
<circle cx="240" cy="284" r="42" fill="url(#graphite)"/>
<circle cx="240" cy="284" r="17" fill="url(#accent)"/>
<circle cx="240" cy="284" r="7" fill="#0B1A1C" opacity=".55"/>
<circle cx="176" cy="346" r="7" fill="url(#steel2)"/>
<circle cx="304" cy="346" r="7" fill="url(#steel2)"/>
<circle cx="304" cy="222" r="7" fill="url(#steel2)"/>
<circle cx="176" cy="222" r="7" fill="url(#steel2)"/>`);

art["vacuum-canister"] = wrap(`
${shadow(220, 400, 140, 18)}
<rect x="112" y="244" width="216" height="140" rx="64" fill="url(#graphite)"/>
<path d="M150 244a90 46 0 0 1 160 0z" fill="url(#accent)" opacity=".92"/>
<circle cx="150" cy="378" r="20" fill="url(#graphite)"/>
<circle cx="288" cy="378" r="20" fill="url(#graphite)"/>
<g transform="rotate(-20 352 176)">
<rect x="336" y="96" width="18" height="150" rx="9" fill="url(#steel2)"/>
<rect x="318" y="62" width="54" height="42" rx="14" fill="url(#graphite)"/>
<rect x="318" y="62" width="54" height="8" rx="4" fill="url(#accent)"/>
</g>
<path d="M300 262c46 6 66-24 62-56" fill="none" stroke="url(#steel2)" stroke-width="16" stroke-linecap="round"/>`);

art["vacuum-bags"] = wrap(`
${shadow(240, 404, 116, 16)}
<path d="M206 150h68a22 22 0 0 1 22 22v34H184v-34a22 22 0 0 1 22-22z" fill="url(#accent)" opacity=".92"/>
<rect x="196" y="176" width="88" height="8" rx="4" fill="#0B1A1C" opacity=".18"/>
<rect x="150" y="220" width="180" height="176" rx="18" fill="url(#steel)"/>
<rect x="150" y="220" width="180" height="40" rx="18" fill="url(#steel2)"/>
<rect x="150" y="220" width="180" height="10" rx="5" fill="url(#accent)"/>
<rect x="176" y="284" width="128" height="10" rx="5" fill="#AEB8C3"/>
<rect x="176" y="306" width="96" height="10" rx="5" fill="#C2CBD5"/>
<rect x="176" y="340" width="128" height="34" rx="12" fill="url(#graphite)"/>
<rect x="192" y="352" width="60" height="10" rx="5" fill="url(#accent)" opacity=".85"/>`);

art["filter-hepa"] = wrap(`
${shadow(240, 392, 96, 15)}
<rect x="172" y="176" width="136" height="202" rx="22" fill="url(#steel)"/>
<g fill="#B9C2CC">
<rect x="184" y="192" width="8" height="172" rx="4"/>
<rect x="204" y="192" width="8" height="172" rx="4"/>
<rect x="224" y="192" width="8" height="172" rx="4"/>
<rect x="244" y="192" width="8" height="172" rx="4"/>
<rect x="264" y="192" width="8" height="172" rx="4"/>
<rect x="284" y="192" width="8" height="172" rx="4"/>
</g>
<rect x="172" y="248" width="136" height="16" fill="url(#accent)" opacity=".9"/>
<ellipse cx="240" cy="176" rx="68" ry="18" fill="url(#steel2)"/>
<ellipse cx="240" cy="176" rx="30" ry="8" fill="url(#accent)"/>`);

art["kettle"] = wrap(`
${shadow(240, 408, 104, 15)}
<rect x="168" y="386" width="144" height="20" rx="10" fill="url(#graphite)"/>
<path d="M176 388V248a64 64 0 0 1 128 0v140z" fill="url(#steel)"/>
<path d="M176 300c-54 10-54 78 0 88" fill="none" stroke="url(#graphite)" stroke-width="17" stroke-linecap="round"/>
<rect x="292" y="248" width="62" height="17" rx="8.5" fill="url(#steel2)" transform="rotate(-38 323 256)"/>
<rect x="226" y="252" width="26" height="124" rx="13" fill="url(#accent)" opacity=".32"/>
<ellipse cx="240" cy="184" rx="46" ry="14" fill="url(#steel2)"/>
<circle cx="240" cy="176" r="13" fill="url(#graphite)"/>
<circle cx="240" cy="378" r="8" fill="url(#accent)"/>
<rect x="180" y="386" width="120" height="6" rx="3" fill="url(#accent)" opacity=".8"/>`);

art["blender"] = wrap(`
${shadow(240, 412, 96, 14)}
<rect x="188" y="306" width="104" height="96" rx="20" fill="url(#graphite)"/>
<circle cx="240" cy="360" r="22" fill="url(#accent)"/>
<circle cx="240" cy="360" r="8" fill="#0B1A1C" opacity=".5"/>
<rect x="288" y="152" width="18" height="112" rx="9" fill="url(#steel2)"/>
<path d="M198 132h84l-10 172h-64z" fill="url(#glass)" stroke="#A6B1BD" stroke-opacity=".55"/>
<rect x="186" y="118" width="108" height="24" rx="12" fill="url(#graphite)"/>
<rect x="206" y="150" width="68" height="10" rx="5" fill="#fff" opacity=".35"/>
<circle cx="240" cy="288" r="15" fill="url(#accent)"/>
<rect x="212" y="262" width="56" height="6" rx="3" fill="url(#steel2)"/>`);

art["espresso"] = wrap(`
${shadow(240, 408, 116, 16)}
<rect x="176" y="128" width="128" height="26" rx="13" fill="url(#steel2)"/>
<rect x="164" y="146" width="152" height="216" rx="24" fill="url(#graphite)"/>
<rect x="182" y="176" width="116" height="72" rx="16" fill="url(#steel)" opacity=".95"/>
<circle cx="240" cy="212" r="17" fill="url(#accent)"/>
<circle cx="240" cy="212" r="6" fill="#0B1A1C" opacity=".5"/>
<rect x="300" y="236" width="10" height="86" rx="5" fill="url(#steel2)"/>
<rect x="214" y="296" width="52" height="18" rx="6" fill="url(#steel2)"/>
<rect x="252" y="302" width="56" height="12" rx="6" fill="url(#graphite)" transform="rotate(16 280 308)"/>
<path d="M222 342h36l-6 42h-24z" fill="url(#steel)"/>
<path d="M258 350c15 0 15 22 0 22" fill="none" stroke="url(#steel2)" stroke-width="7"/>
<rect x="188" y="360" width="104" height="14" rx="7" fill="url(#steel2)"/>
<rect x="196" y="382" width="14" height="12" rx="4" fill="url(#graphite)"/>
<rect x="270" y="382" width="14" height="12" rx="4" fill="url(#graphite)"/>`);

art["airfryer"] = wrap(`
${shadow(240, 404, 110, 16)}
<rect x="150" y="150" width="180" height="228" rx="34" fill="url(#graphite)"/>
<rect x="176" y="170" width="128" height="48" rx="16" fill="url(#steel)" opacity=".92"/>
<rect x="196" y="188" width="42" height="12" rx="6" fill="url(#accent)"/>
<circle cx="270" cy="194" r="7" fill="url(#steel2)"/>
<rect x="150" y="234" width="180" height="7" fill="url(#accent)" opacity=".85"/>
<rect x="176" y="252" width="128" height="106" rx="20" fill="url(#steel)"/>
<rect x="196" y="294" width="88" height="18" rx="9" fill="url(#graphite)"/>
<rect x="168" y="378" width="18" height="14" rx="5" fill="url(#steel2)"/>
<rect x="294" y="378" width="18" height="14" rx="5" fill="url(#steel2)"/>`);

art["microwave"] = wrap(`
${shadow(240, 366, 150, 18)}
<rect x="104" y="156" width="272" height="184" rx="22" fill="url(#steel)"/>
<rect x="120" y="172" width="182" height="152" rx="12" fill="url(#graphite)"/>
<rect x="132" y="184" width="158" height="128" rx="8" fill="#0D1A22" opacity=".6"/>
<path d="M140 300l62-112h26l-62 112z" fill="#fff" opacity=".07"/>
<rect x="304" y="180" width="10" height="140" rx="5" fill="url(#accent)"/>
<rect x="322" y="172" width="42" height="152" rx="10" fill="url(#steel2)"/>
<circle cx="343" cy="196" r="6" fill="url(#accent)"/>
<rect x="332" y="256" width="22" height="8" rx="4" fill="#AEB8C3"/>
<rect x="332" y="274" width="22" height="8" rx="4" fill="#AEB8C3"/>
<rect x="132" y="340" width="16" height="12" rx="4" fill="url(#graphite)"/>
<rect x="332" y="340" width="16" height="12" rx="4" fill="url(#graphite)"/>`);

art["washer"] = wrap(`
${shadow(240, 412, 128, 16)}
<rect x="122" y="106" width="236" height="296" rx="24" fill="url(#steel)"/>
<path d="M122 130a24 24 0 0 1 24-24h188a24 24 0 0 1 24 24v34H122z" fill="url(#steel2)"/>
<circle cx="322" cy="140" r="15" fill="url(#graphite)"/>
<circle cx="322" cy="140" r="5" fill="url(#accent)"/>
<rect x="150" y="132" width="70" height="14" rx="7" fill="url(#graphite)" opacity=".85"/>
<circle cx="240" cy="268" r="82" fill="url(#graphite)"/>
<circle cx="240" cy="268" r="60" fill="url(#glass)" opacity=".92"/>
<circle cx="240" cy="268" r="60" fill="none" stroke="url(#accent)" stroke-width="7"/>
<path d="M204 240a46 46 0 0 1 60-14" fill="none" stroke="#fff" stroke-opacity=".55" stroke-width="8" stroke-linecap="round"/>
<rect x="140" y="386" width="18" height="12" rx="4" fill="url(#steel2)"/>
<rect x="322" y="386" width="18" height="12" rx="4" fill="url(#steel2)"/>`);

art["airpurifier"] = wrap(`
${shadow(240, 410, 96, 15)}
<rect x="168" y="116" width="144" height="292" rx="46" fill="url(#steel)"/>
<g fill="#B7C1CC">
<rect x="192" y="212" width="96" height="7" rx="3.5"/>
<rect x="192" y="230" width="96" height="7" rx="3.5"/>
<rect x="192" y="248" width="96" height="7" rx="3.5"/>
<rect x="192" y="266" width="96" height="7" rx="3.5"/>
<rect x="192" y="284" width="96" height="7" rx="3.5"/>
<rect x="192" y="302" width="96" height="7" rx="3.5"/>
<rect x="192" y="320" width="96" height="7" rx="3.5"/>
</g>
<ellipse cx="240" cy="116" rx="72" ry="18" fill="url(#steel2)"/>
<ellipse cx="240" cy="116" rx="46" ry="11" fill="none" stroke="url(#accent)" stroke-width="6"/>
<rect x="228" y="140" width="24" height="7" rx="3.5" fill="url(#accent)"/>
<rect x="176" y="366" width="128" height="10" rx="5" fill="url(#accent)" opacity=".8"/>`);

art["iron"] = wrap(`
${shadow(240, 400, 120, 16)}
<path d="M118 340h244l-26 52H144z" fill="url(#graphite)"/>
<rect x="150" y="282" width="180" height="62" rx="30" fill="url(#steel)"/>
<rect x="150" y="296" width="180" height="11" fill="url(#accent)" opacity=".85"/>
<path d="M186 282v-50a54 54 0 0 1 108 0v50" fill="none" stroke="url(#graphite)" stroke-width="20" stroke-linecap="round"/>
<rect x="226" y="212" width="32" height="46" rx="12" fill="url(#glass)"/>
<rect x="234" y="222" width="16" height="22" rx="8" fill="url(#accent)" opacity=".5"/>`);

art["toaster"] = wrap(`
${shadow(240, 384, 110, 15)}
<rect x="176" y="192" width="42" height="18" rx="9" fill="url(#graphite)"/>
<rect x="262" y="192" width="42" height="18" rx="9" fill="url(#graphite)"/>
<rect x="150" y="206" width="180" height="152" rx="32" fill="url(#steel)"/>
<rect x="150" y="302" width="180" height="13" fill="url(#accent)" opacity=".85"/>
<rect x="324" y="228" width="13" height="44" rx="6.5" fill="url(#graphite)"/>
<circle cx="240" cy="330" r="13" fill="url(#steel2)"/>
<circle cx="240" cy="330" r="5" fill="url(#accent)"/>
<rect x="166" y="352" width="16" height="12" rx="4" fill="url(#steel2)"/>
<rect x="298" y="352" width="16" height="12" rx="4" fill="url(#steel2)"/>`);

art["dishwasher"] = wrap(`
${shadow(240, 412, 128, 16)}
<rect x="122" y="106" width="236" height="296" rx="24" fill="url(#steel)"/>
<path d="M122 130a24 24 0 0 1 24-24h188a24 24 0 0 1 24 24v28H122z" fill="url(#steel2)"/>
<rect x="150" y="134" width="80" height="14" rx="7" fill="url(#graphite)" opacity=".85"/>
<circle cx="326" cy="141" r="10" fill="url(#accent)"/>
<rect x="122" y="158" width="236" height="16" fill="url(#accent)" opacity=".85"/>
<rect x="150" y="196" width="180" height="14" rx="7" fill="#B7C1CC"/>
<rect x="150" y="222" width="180" height="14" rx="7" fill="#C4CDD7"/>
<rect x="150" y="248" width="180" height="14" rx="7" fill="#B7C1CC"/>
<rect x="150" y="286" width="180" height="96" rx="12" fill="url(#graphite)" opacity=".9"/>
<rect x="150" y="286" width="180" height="96" rx="12" fill="none" stroke="url(#accent)" stroke-width="4" opacity=".6"/>`); 

for (const [name, svg] of Object.entries(art)) {
  writeFileSync(join(OUT, `${name}.svg`), svg);
}
console.log(`illustrations: ${Object.keys(art).length}`);
