import { execFileSync } from "node:child_process";
import fs from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import sharp from "sharp";

const output = path.resolve("public/brand-assets/powered-by");
await fs.mkdir(output, { recursive: true });

// Hand-fit to the approved 231 × 264 shield and 446 × 58 lettering.
// The horizontal lockup keeps the original relative scale and placement.
const shield = `
  <path d="M115.8 4.65 4.55 71.9V194.2L65.85 230.9V216.4L46.7 189.25V142.35L55.8 125.35
    C52 121.45 48.15 118.35 48.15 112.95C48.15 108.85 51.65 105.5 55.8 105.5
    C59.3 105.5 62.4 107.75 66.15 111.45L76.55 102.15
    C68.95 93.35 65.25 89.8 56.2 89.8C42.8 89.8 33 99.35 33 112.9
    C33 121.9 36.3 127.15 43 134.85L34.25 153.55V189.3
    C34.25 192.4 35.1 195.55 36.55 198.2L17.4 186.15V79.3L115.8 19.9L213.85 79.55V186.35
    L194 198.25C195 195.55 195.4 192.5 195.4 189.4V152.85L187 135.05
    C193.65 127.25 197.35 121.45 197.35 112.85C197.35 99.35 188.1 89.8 174.35 89.8
    C164.55 89.8 160.7 93.55 153.2 102.15L163.25 111.55
    C167.45 107.8 170.5 105.55 174.15 105.55C178.55 105.55 182.2 108.85 182.2 112.95
    C182.2 118.05 178.5 121.7 174.6 125.45L183.35 144.35V189.05L164.2 216.7V231.2L226.65 194.3V71.9Z"/>
  <path d="M81.25 141.75C75.8 141.75 72.1 145.4 72.1 150.15
    C72.1 153.3 73.65 154.6 76.65 156.2C79.05 157.4 79.91 160.55 84.9 160.55
    C89.47 160.55 92.57 156.94 92.57 152.5C92.57 146.83 86.8 141.75 81.25 141.75Z
    M148.15 141.8C142.45 141.8 136.18 147.05 136.18 152.55C136.18 157.2 139.65 160.55 144.32 160.55
    C148.9 160.55 150.05 157.37 152.39 156.04C154.9 154.62 156.2 153.47 156.2 149.9
    C156.2 145.3 152.93 141.8 148.15 141.8Z"/>
  <path d="M102 184.05H128C130.3 184.05 131.65 185.4 131.65 187.8V193.8
    C131.65 198.25 124.55 203.27 119 205.75V215.55L123.8 221.65H106.05L111.1 215.55V205.7
    C105.7 203.3 98.1 198.45 98.1 192.85V188.1C98.1 185.7 99.6 184.05 102 184.05Z
    M82.65 226.65 115.55 245.55 147.75 226.65V241.2L115.55 260.5 82.75 241.2Z"/>`;

const wordmark = `
  <path fill-rule="evenodd" d="M4.6 5.13H27.1C35.7 5.13 41.16 10.37 41.16 17.75C41.16 22.58 38.61 26.28 35.44 28.57
    C40.46 30.76 43.27 34.66 43.27 40.1C43.27 48.19 37.09 53.58 27.36 53.58H4.6Z
    M13.13 13.02V25.16H24.62C29.65 25.16 32.58 22.8 32.58 19.03C32.58 15.26 29.74 13.02 24.62 13.02Z
    M13.13 32.97V45.77H26.54C31.79 45.77 34.69 43.25 34.69 39.33C34.69 35.39 31.7 32.97 26.54 32.97Z
    M61.72 5.12H95.15V13.04H70.35V25.27H92.23V33.27H70.35V45.78H95.52V53.61H61.72Z
    M131.48 5.08H140.43L159.55 53.58H150.69L146.44 42.83H125.12L120.83 53.58H112.11Z
    M135.87 15.06 128.25 34.88H143.38Z
    M176.47 5.1H197.3C207.48 5.1 213.72 11.63 213.72 20.86C213.72 28.11 210.09 33.25 203.88 36.07
    L214.8 53.61H204.94L194.7 36.94H185.09V53.61H176.47Z
    M185.09 13.02V28.89H196.65C202.13 28.89 205.32 25.73 205.32 20.92C205.32 16.15 202.16 13.02 196.65 13.02Z
    M276.48 4.5C284.35 4.5 290.58 7.59 295.25 13.12L289.12 18.37C285.59 14.67 281.53 12.63 276.48 12.63
    C267.18 12.63 261.52 20.05 261.52 29.46C261.52 38.9 267.27 46.27 276.79 46.27
    C281.54 46.27 285.69 44.26 288.56 41.55V34.42H277.22V26.85H296.94V45.09
    C292.03 50.46 285.13 54.32 276.71 54.32C262.57 54.32 252.44 43.73 252.44 29.46
    C252.44 15.31 262.53 4.5 276.48 4.5Z
    M315.85 5.1H336.44C346.62 5.1 352.95 11.63 352.95 20.86C352.95 28.11 349.29 33.25 342.81 36.07
    L353.96 53.61H344.22L333.68 36.94H324.18V53.61H315.85Z
    M324.18 13.02V28.89H335.83C341.3 28.89 344.42 25.73 344.42 20.92C344.42 16.15 341.26 13.02 335.83 13.02Z
    M371.09 5.06H379.95V53.7H371.09Z
    M400.33 5.1H417.67C432.66 5.1 442.17 14.97 442.17 29.39C442.17 43.81 432.66 53.65 417.67 53.65H400.33Z
    M408.9 13.14V45.73H417.28C427.18 45.73 433.84 39.32 433.84 29.39C433.84 19.45 427.18 13.14 417.28 13.14Z"/>`;

const light = { surface: "#F7F6F2", ink: "#171717", muted: "#575753", border: "#B9B8B1" };
const dark = { surface: "#171717", ink: "#F7F6F2", muted: "#C2C2BC", border: "#63635E" };
const marks = (ink) => `<g fill="${ink}"><g transform="translate(3.45 2.55) scale(.209)">${shield}</g><g transform="translate(68.05 20.35) scale(.3655)">${wordmark}</g></g>`;
const lockup = (x, y, scale, ink) => `<g transform="translate(${x} ${y}) scale(${scale})">${marks(ink)}</g>`;
const font = "Arial, Helvetica, sans-serif";
const text = (x, y, value, size, colour, weight = 400) =>
  `<text x="${x}" y="${y}" fill="${colour}" font-family="${font}" font-size="${size}" font-weight="${weight}">${value}</text>`;
const svg = (width, height, title, body) => `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" role="img" aria-labelledby="title">
  <title id="title">${title}</title>
  ${body}
</svg>\n`;

const formats = {
  inline: { width: 184, height: 44, art: (c) =>
    text(3, 26, "Powered by", 12, c.muted, 500) + lockup(74, 8, 0.45, c.ink) },
  stacked: { width: 132, height: 64, art: (c) =>
    text(9, 20, "Powered by", 12, c.muted, 500) + lockup(6, 23, 0.51, c.ink) },
  badge: { width: 198, height: 44, art: (c) =>
    `<rect x=".5" y=".5" width="197" height="43" rx="8" fill="${c.surface}" stroke="${c.border}"/>`
    + text(13, 26, "Powered by", 12, c.muted, 500) + lockup(84, 8, 0.45, c.ink) },
};
const kitFiles = [];
async function writeAsset(name, artwork, density, keepSvg = true) {
  if (keepSvg) {
    await fs.writeFile(path.join(output, `${name}.svg`), artwork);
    kitFiles.push(`${name}.svg`);
  }
  await sharp(Buffer.from(artwork), { density }).png().toFile(path.join(output, `${name}.png`));
  kitFiles.push(`${name}.png`);
}

for (const [mode, colours] of [["light", light], ["dark", dark]]) {
  for (const [format, { width, height, art }] of Object.entries(formats)) {
    await writeAsset(`powered-by-bear-grid-${format}-${mode}`, svg(width, height, "Powered by Bear Grid", art(colours)), 288);
  }
  const background = `<rect width="840" height="214" fill="${colours.surface}"/>`;
  const artwork = `<g transform="translate(123 41) scale(3)">${formats.badge.art(colours)}</g>`;
  await writeAsset(`preview-${mode}`, svg(840, 214, "Powered by Bear Grid", background + artwork), 72, false);
}

const line = (x1, y, x2, colour) => `<path d="M${x1} ${y}H${x2}" stroke="${colour}"/>`;
const box = (width, height, colour) => `<rect width="${width}" height="${height}" rx="14" fill="${colour}"/>`;
const section = (y, body) => `<g transform="translate(40 ${y})">${body}</g>`;
const footerLine = (label, y, colours) => text(30, y, label, 15, colours.muted);

const sites = svg(840, 878, "Powered by Bear Grid on three partner sites", `
  <rect width="840" height="878" fill="#ECEAE4"/>
  ${text(40, 56, "Powered by Bear Grid in context", 33, light.ink, 700)}
  ${text(40, 85, "Three sample partner footers", 16, light.muted)}
  ${section(111, box(760, 216, "#FFFFFF")
    + text(30, 38, "CONSULTANCY / INLINE", 13, light.muted, 700)
    + text(30, 92, "Northline Advisory", 26, light.ink, 700)
    + text(518, 91, "Services  ·  About  ·  Contact", 15, light.muted)
    + line(30, 148, 730, "#D5D5D1")
    + footerLine("© Northline Advisory · Privacy", 187, light)
    + `<g transform="translate(546 162)">${formats.inline.art(light)}</g>`)}
  ${section(347, box(760, 216, "#202225")
    + text(30, 38, "DIGITAL PRODUCT / BADGE", 13, dark.muted, 700)
    + text(30, 92, "Fieldwork", 26, dark.ink, 700)
    + text(465, 91, "Documentation  ·  Status  ·  Support", 15, dark.muted)
    + line(30, 148, 730, "#53555A")
    + footerLine("© Fieldwork · Terms · Privacy", 187, dark)
    + `<g transform="translate(532 162)">${formats.badge.art(dark)}</g>`)}
  ${section(583, box(760, 251, "#EEE4D5")
    + text(30, 38, "PORTFOLIO / STACKED", 13, light.muted, 700)
    + `<text x="30" y="106" fill="#272319" font-family="Georgia, serif" font-size="38">Atelier Sable</text>`
    + text(528, 104, "Selected work  ·  Contact", 15, light.muted)
    + line(30, 153, 730, "#BDB2A2")
    + footerLine("© Atelier Sable · Rotterdam", 205, light)
    + `<g transform="translate(598 167)">${formats.stacked.art(light)}</g>`)}
`);
await writeAsset("preview-on-sites", sites, 72, false);

const readme = `# Powered by Bear Grid

The kit contains three layouts in light and dark versions. Each comes as SVG for websites and 4× PNG for documents or chats.

- **Inline** for a standard footer row.
- **Stacked** for a narrow footer column or an editorial layout.
- **Badge** when a visible border and its own background help identify the link.

The light variant uses dark artwork for light surfaces. The dark variant uses light artwork for dark surfaces. The inline and stacked variants have transparent backgrounds. Use SVG at its native CSS size and allow the surrounding footer to wrap on mobile.

The SVGs use the existing Bear Grid identity, with the shield and company lettering redrawn using hand-placed line and Bézier segments. The separate “Powered by” caption uses Arial or a system sans serif.

## Footer link

Upload the chosen asset with your site so it is served from your own domain. Keep a visible keyboard focus style on the link.

\`\`\`html
<a href="https://beargridsolutions.com/">
  <img src="/assets/powered-by-bear-grid-badge-light.svg"
       width="198" height="44" alt="Powered by Bear Grid">
</a>
\`\`\`

For inline use 184 × 44; for stacked use 132 × 64. Use preview-on-sites.png to see all three in context.
`;
await fs.writeFile(path.join(output, "README.md"), readme);
kitFiles.push("README.md");

const zipDir = await fs.mkdtemp(path.join(os.tmpdir(), "powered-by-bear-grid-"));
try {
  await Promise.all(kitFiles.map(async (file) => {
    const target = path.join(zipDir, file);
    await fs.copyFile(path.join(output, file), target);
    const timestamp = new Date("2000-01-01T00:00:00Z");
    await fs.utimes(target, timestamp, timestamp);
  }));
  const zipPath = path.join(zipDir, "powered-by-bear-grid-kit.zip");
  execFileSync("zip", ["-q", "-X", zipPath, ...kitFiles.sort()], { cwd: zipDir, env: { ...process.env, TZ: "UTC" } });
  await fs.copyFile(zipPath, path.join(output, "powered-by-bear-grid-kit.zip"));
} finally {
  await fs.rm(zipDir, { recursive: true, force: true });
}
