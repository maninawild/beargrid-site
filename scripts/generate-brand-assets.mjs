import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { readFile, readdir, writeFile } from "node:fs/promises";
import sharp from "sharp";

const check = process.argv.includes("--check");
const root = new URL("../", import.meta.url);
const master = "docs/branding/master/bear-grid-mark.svg";
const lettering = "docs/branding/master/bear-grid-wordmark.svg";
const ink = "#171717";
const paper = "#F7F6F2";
const outputs = {};

const resolve = (path) => new URL(path, root);
const sha256 = (data) => createHash("sha256").update(data).digest("hex");
const [markFile, wordFile] = await Promise.all([master, lettering].map((path) => readFile(resolve(path), "utf8")));

function artwork(source) {
  const group = source.match(/<g transform="scale\(\.125\)">\s*(<path [^>]+\/>)\s*<\/g>/);
  assert.ok(group, "Expected the original vector path and scale in the brand master.");
  return group[0];
}

const mark = artwork(markFile);
const word = artwork(wordFile);
const place = (art, x, y, scale) => '<g transform="translate(' + x + ' ' + y + ') scale(' + scale + ')">' + art + "</g>";
const canvas = (width, height, color, body, title = "Bear Grid") =>
  '<svg xmlns="http://www.w3.org/2000/svg" width="' + width + '" height="' + height + '" viewBox="0 0 ' + width + " " + height + '" role="img" aria-labelledby="title" color="' + color + '">\n  <title id="title">' + title + '</title>\n  ' + body + "\n</svg>\n";
const ground = (width, height) => '<rect width="' + width + '" height="' + height + '" fill="' + paper + '"/>';

async function output(path, contents) {
  const expected = Buffer.from(contents);
  if (check) {
    const actual = await readFile(resolve(path));
    const message = path + " drifted. Run npm run brand:generate.";
    if (path.endsWith(".png") && !actual.equals(expected)) {
      // PNG compression may vary between libvips builds. Require identical dimensions and RGBA pixels.
      const decode = (bytes) => sharp(bytes).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
      const [stored, rendered] = await Promise.all([decode(actual), decode(expected)]);
      assert.ok(stored.info.width === rendered.info.width && stored.info.height === rendered.info.height &&
        stored.data.equals(rendered.data) && (await sharp(actual).metadata()).format === "png", message);
    } else {
      assert.ok(actual.equals(expected), message);
    }
    return actual;
  } else {
    await writeFile(resolve(path), expected);
    return expected;
  }
}

async function asset(key, name, width, height, format, contents, label) {
  const bytes = await output("public/brand/" + name, contents);
  outputs[key] = { url: "/brand/" + name, width, height, format, label };
  return bytes;
}

const png = async (svg) => sharp(Buffer.from(svg)).png({ compressionLevel: 9, adaptiveFiltering: true }).toBuffer();

async function logo(key, name, width, height, color, body, label) {
  const svg = canvas(width, height, color, body);
  await asset(key, name + ".svg", width, height, "svg", svg, label + " · SVG");
  await asset(key + "Png", name + ".png", width * 3, height * 3, "png",
    await png(svg.replace('width="' + width + '" height="' + height + '"', 'width="' + width * 3 + '" height="' + height * 3 + '"')),
    label + " · PNG");
}

const horizontal = place(mark, 3.45, 2.55, .209) + place(word, 68.05, 20.35, .3655);
const stacked = place(mark, 108, 0, 1) + place(word, 0, 297, 1);
await logo("mark", "bear-grid-mark", 231, 264, ink, mark, "Mark · light backgrounds");
await logo("markInverse", "bear-grid-mark-inverse", 231, 264, paper, mark, "Mark · dark backgrounds");
await logo("horizontal", "bear-grid-logo-horizontal", 234, 61, ink, horizontal, "Horizontal lockup · light backgrounds");
await logo("horizontalInverse", "logo-light", 234, 61, paper, horizontal, "Horizontal lockup · dark backgrounds");
await logo("stacked", "bear-grid-logo-stacked", 446, 356, ink, stacked, "Stacked lockup · light backgrounds");
await logo("stackedInverse", "bear-grid-logo-stacked-inverse", 446, 356, paper, stacked, "Stacked lockup · dark backgrounds");
await logo("wordmark", "bear-grid-wordmark", 446, 58, ink, word, "Wordmark · light backgrounds");
await logo("wordmarkInverse", "bear-grid-wordmark-inverse", 446, 58, paper, word, "Wordmark · dark backgrounds");
await output("public/brand/logo-dark.svg", canvas(234, 61, ink, horizontal));

function square(size, fraction, { opaque = false, autoTheme = false } = {}) {
  const scale = size * fraction / 264;
  const style = autoTheme ? '<style>@media (prefers-color-scheme: dark) { svg { color: ' + paper + '; } }</style>' : "";
  const background = opaque ? ground(size, size) : "";
  return canvas(size, size, ink, style + background + place(mark, (size - 231 * scale) / 2, (size - 264 * scale) / 2, scale));
}

await asset("favicon", "favicon.svg", 288, 288, "svg", square(288, .90, { autoTheme: true }), "Browser icon · SVG");
const icoFrames = [];
for (const size of [16, 32, 48]) {
  const bytes = await png(square(size, .90));
  const verified = await asset("favicon" + size, "favicon-" + size + "x" + size + ".png", size, size, "png", bytes, "Browser icon · " + size + " px");
  icoFrames.push({ size, bytes: verified });
}

const directory = Buffer.alloc(6 + 16 * icoFrames.length);
directory.writeUInt16LE(1, 2);
directory.writeUInt16LE(icoFrames.length, 4);
let offset = directory.length;
for (const [index, { size, bytes }] of icoFrames.entries()) {
  const entry = 6 + 16 * index;
  directory[entry] = directory[entry + 1] = size;
  directory.writeUInt16LE(1, entry + 4);
  directory.writeUInt16LE(32, entry + 6);
  directory.writeUInt32LE(bytes.length, entry + 8);
  directory.writeUInt32LE(offset, entry + 12);
  offset += bytes.length;
}
await output("src/app/favicon.ico", Buffer.concat([directory, ...icoFrames.map(({ bytes }) => bytes)]));
outputs.ico = { url: "/favicon.ico", format: "ico", sizes: [16, 32, 48], label: "Browser icon · ICO" };

for (const [key, name, size, fraction, label] of [
  ["apple", "apple-touch-icon.png", 180, .76, "Apple touch icon"],
  ["app192", "android-chrome-192x192.png", 192, .80, "App icon · 192 px"],
  ["app512", "android-chrome-512x512.png", 512, .80, "App icon · 512 px"],
  ["maskable", "maskable-icon-512.png", 512, .76, "Maskable app icon"],
  ["organization", "organization-logo.png", 512, .78, "Organization logo"],
]) {
  await asset(key, name, size, size, "png", await png(square(size, fraction, { opaque: key !== "organization" })), label);
}

for (const [key, filename, height, label] of [
  ["openGraph", "social-og.png", 630, "Open Graph preview"],
  ["twitter", "social-x.png", 600, "X preview"],
]) {
  const width = 1200;
  const scale = 1.12;
  const art = place(stacked, (width - 446 * scale) / 2, (height - 356 * scale) / 2, scale);
  const image = await png(canvas(width, height, ink, ground(width, height) + art));
  await asset(key, filename, width, height, "png", image, label);
  if (key === "openGraph") await output("public/brand/og-logo.png", image);
}

await output("public/brand/asset-manifest.json", JSON.stringify({
  identity: "Bear Grid — hexagonal bear",
  status: "approved-production",
  palette: { ink, paper },
  master: { path: master, sha256: sha256(markFile) },
  wordmark: { path: lettering, sha256: sha256(wordFile) },
  assets: outputs,
}, null, 2) + "\n");

if (check) {
  const files = Object.values(outputs)
    .map(({ url }) => url)
    .filter((url) => url.startsWith("/brand/"))
    .map((url) => url.split("/").at(-1));
  assert.deepEqual((await readdir(resolve("public/brand/"))).sort(), ["asset-manifest.json", "logo-dark.svg", "og-logo.png", ...files].sort());
}

console.log(check ? "Approved brand assets verified." : "Approved brand assets generated.");
