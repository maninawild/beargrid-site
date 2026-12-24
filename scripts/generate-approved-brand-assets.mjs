import { execFileSync } from "node:child_process";
import fs from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import sharp from "sharp";

const publicDir = path.resolve("public");
const brandDir = path.join(publicDir, "brand");
const outputDir = path.join(publicDir, "brand-assets");
const privateKitDir = path.resolve("private/brand-review");
const paper = "#F7F6F2";
const ink = "#171717";

const pages = [
  ["default", "Bear Grid", "Independent R&D consultancy"],
  ["home", "Bear Grid", "Independent R&D consultancy · Netherlands"],
  ["expertise", "Expertise", "Technology assessment · R&D strategy"],
  ["history", "History", "Founded in 2019 · Netherlands"],
  ["investors", "Investors", "Venture validation · Innovation partnerships"],
  ["contact", "Contact", "Independent R&D consultancy"],
];
const dutchPages = [
  ["default", "Bear Grid", "Onafhankelijk R&D-adviesbureau"],
  ["home", "Bear Grid", "Onafhankelijk R&D-adviesbureau · Nederland"],
  ["expertise", "Expertise", "Technologiebeoordeling · R&D-strategie"],
  ["history", "Geschiedenis", "Opgericht in 2019 · Nederland"],
  ["investors", "Investeerders", "Validatie · Innovatiepartnerschappen"],
  ["contact", "Contact", "Onafhankelijk R&D-adviesbureau"],
];

const escapeXml = (value) =>
  value.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;");

const svgDocument = (width, height, body) =>
  `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}">${body}</svg>`;

async function raster(svgText, filename, width, height, background = "#00000000") {
  await sharp(Buffer.from(svgText), { density: 288 })
    .resize(width, height, { fit: "contain", background })
    .png({ compressionLevel: 9, adaptiveFiltering: true })
    .toFile(path.join(outputDir, filename));
}

await fs.mkdir(outputDir, { recursive: true });

const markSvg = await fs.readFile(path.join(brandDir, "bear-grid-mark.svg"), "utf8");
const inverseMark = await fs.readFile(path.join(brandDir, "bear-grid-mark-inverse.svg"), "utf8");
const horizontal = await fs.readFile(path.join(brandDir, "bear-grid-logo-horizontal.svg"), "utf8");
const inverseHorizontal = await fs.readFile(path.join(brandDir, "logo-light.svg"), "utf8");
const stacked = await fs.readFile(path.join(brandDir, "bear-grid-logo-stacked.svg"), "utf8");
const wordmark = await fs.readFile(path.join(brandDir, "bear-grid-wordmark.svg"), "utf8");

const logos = [
  ["bear-grid-logo-horizontal", horizontal, 1872, 488],
  ["bear-grid-logo-horizontal-light", inverseHorizontal, 1872, 488],
  ["bear-grid-logo-stacked", stacked, 1784, 1424],
  ["bear-grid-logo-stacked-light", stacked.replace(`color="${ink}"`, `color="${paper}"`), 1784, 1424],
  ["bear-grid-logo-mark", markSvg, 924, 1056],
  ["bear-grid-logo-black", markSvg, 924, 1056],
  ["bear-grid-logo-white", inverseMark, 924, 1056],
  ["bear-grid-wordmark", wordmark, 1784, 232],
];

for (const [name, artwork, width, height] of logos) {
  await fs.writeFile(path.join(outputDir, `${name}.svg`), artwork);
  await raster(artwork, `${name}.png`, width, height);
}
await fs.copyFile(path.join(outputDir, "bear-grid-logo-mark.png"), path.join(publicDir, "logos/bear-grid-logo.png"));

const siteAssets = [
  ["favicon.svg", "icon.svg"],
  ["favicon-16x16.png", "favicon-16x16.png"],
  ["favicon-32x32.png", "favicon-32x32.png"],
  ["favicon-48x48.png", "favicon-48x48.png"],
  ["organization-logo.png", "organization-logo.png"],
  ["apple-touch-icon.png", "apple-touch-icon.png"],
  ["android-chrome-192x192.png", "icon-192.png"],
  ["android-chrome-512x512.png", "icon-512.png"],
  ["maskable-icon-512.png", "maskable-icon-512.png"],
  ["og-logo.png", "og-logo.png"],
];
for (const [source, target] of siteAssets) {
  await fs.copyFile(path.join(brandDir, source), path.join(outputDir, target));
}
await fs.copyFile(path.resolve("src/app/favicon.ico"), path.join(outputDir, "favicon.ico"));

for (const [source, target] of [
  ["icon.svg", "icon.svg"],
  ["icon-192.png", "icon-192.png"],
  ["icon-512.png", "icon-512.png"],
  ["apple-touch-icon.png", "apple-touch-icon.png"],
  ["og-logo.png", "og.png"],
]) {
  await fs.copyFile(path.join(outputDir, source), path.join(publicDir, target));
}

function placedMark(x, y, width, height) {
  return markSvg.replace(/<svg [^>]+>/, (root) => {
    const artworkRoot = root.replace(/ (?:width|height)="[^"]*"/g, "");
    return artworkRoot.replace("<svg ", `<svg x="${x}" y="${y}" width="${width}" height="${height}" `);
  });
}

function socialSvg(title, descriptor, width = 1200, height = 630, country = "NETHERLANDS") {
  return svgDocument(
    width,
    height,
    `<rect width="${width}" height="${height}" fill="${paper}"/>
     ${placedMark(76, 104, 235, 205)}
     <text x="390" y="225" fill="${ink}" font-family="Inter,Arial,Helvetica,sans-serif" font-size="${title.length > 18 ? 62 : 78}" font-weight="700" letter-spacing="1">${escapeXml(title)}</text>
     <line x1="394" y1="265" x2="1115" y2="265" stroke="#92918E" stroke-width="3"/>
     <text x="394" y="332" fill="${ink}" font-family="Inter,Arial,Helvetica,sans-serif" font-size="30" font-weight="500">${escapeXml(descriptor)}</text>
     <text x="394" y="445" fill="${ink}" font-family="Inter,Arial,Helvetica,sans-serif" font-size="19" font-weight="700" letter-spacing="5">BEAR GRID · ${country}</text>`,
  );
}

for (const [slug, title, descriptor] of pages) {
  await raster(socialSvg(title, descriptor), `og-${slug}.png`, 1200, 630);
}
await raster(socialSvg("Bear Grid", "Independent R&D consultancy", 1200, 600), "twitter-default.png", 1200, 600);
for (const [slug, title, descriptor] of dutchPages) {
  await raster(socialSvg(title, descriptor, 1200, 630, "NEDERLAND"), `og-${slug}-nl.png`, 1200, 630);
}
await raster(socialSvg("Bear Grid", "Onafhankelijk R&D-adviesbureau", 1200, 600, "NEDERLAND"), "twitter-default-nl.png", 1200, 600);

const zipName = "bear-grid-brand-kit.zip";
const files = [
  "README.md",
  ...logos.flatMap(([name]) => [`${name}.svg`, `${name}.png`]),
  ...siteAssets.map(([, target]) => target),
  "favicon.ico",
  ...pages.map(([slug]) => `og-${slug}.png`),
  ...dutchPages.map(([slug]) => `og-${slug}-nl.png`),
  "twitter-default.png",
  "twitter-default-nl.png",
  "asset-manifest.json",
].sort();
const manifest = {
  source: "/brand/bear-grid-mark.svg",
  identity: "Approved Bear Grid shield and wordmark",
  palette: { ink, paper },
  archive: "/brand-assets-review/kit",
  files,
};
await fs.writeFile(path.join(outputDir, "asset-manifest.json"), `${JSON.stringify(manifest, null, 2)}\n`);

const zipDir = await fs.mkdtemp(path.join(os.tmpdir(), "bear-grid-kit-"));
try {
  await Promise.all(files.map(async (file) => {
    const copy = path.join(zipDir, file);
    await fs.copyFile(path.join(outputDir, file), copy);
    const timestamp = new Date("2000-01-01T00:00:00Z");
    await fs.utimes(copy, timestamp, timestamp);
  }));
  const zipPath = path.join(zipDir, zipName);
  execFileSync("zip", ["-q", "-X", zipPath, ...files], {
    cwd: zipDir,
    env: { ...process.env, TZ: "UTC" },
  });
  await fs.mkdir(privateKitDir, { recursive: true });
  await fs.copyFile(zipPath, path.join(privateKitDir, zipName));
} finally {
  await fs.rm(zipDir, { recursive: true, force: true });
}
