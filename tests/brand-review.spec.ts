import { expect, test } from "@playwright/test";
import sharp from "sharp";
import { brandReviewTest } from "./brand-review-fixture";

test("gallery and bundle require credentials on the otherwise public site", async ({ request }) => {
  for (const route of ["/brand-assets-review", "/brand-assets-review/kit", "/brand-assets/bear-grid-brand-kit.zip"]) {
    const response = await request.get(route);
    expect(response.status(), route).toBe(401);
    expect(response.headers()["www-authenticate"]).toMatch(/^Basic /);
    expect(response.headers()["cache-control"]).toContain("no-store");
    const rejected = await request.get(route, {
      headers: { Authorization: "Basic " + Buffer.from("beargrid:invalid").toString("base64") },
    });
    expect(rejected.status(), route).toBe(401);
  }
  for (const route of ["/", "/nl", "/manifest.webmanifest", "/brand-assets/powered-by/powered-by-bear-grid-kit.zip"]) {
    expect((await request.get(route)).status(), route).toBe(200);
  }
});

test("browser and Organization files are transparent, installation icons keep a solid backing", async ({ request }) => {
  for (const [file, rgba] of [
    ["favicon-16x16.png", [0, 0, 0, 0]],
    ["favicon-32x32.png", [0, 0, 0, 0]],
    ["favicon-48x48.png", [0, 0, 0, 0]],
    ["organization-logo.png", [0, 0, 0, 0]],
    ["apple-touch-icon.png", [247, 246, 242, 255]],
    ["android-chrome-512x512.png", [247, 246, 242, 255]],
    ["maskable-icon-512.png", [247, 246, 242, 255]],
  ] as const) {
    const response = await request.get("/brand/" + file);
    expect(response.status(), file).toBe(200);
    const pixel = await sharp(await response.body()).ensureAlpha()
      .extract({ left: 0, top: 0, width: 1, height: 1 }).raw().toBuffer();
    expect([...pixel], file).toEqual(rgba);
  }
});

brandReviewTest("authenticated gallery loads at both sizes and serves the ZIP privately", async ({ page, request }) => {
  for (const width of [320, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    const response = await page.goto("/brand-assets-review");
    expect(response?.status()).toBe(200);
    expect(response?.headers()["cache-control"]).toContain("no-store");
    await expect(page.getByRole("heading", { name: "Bear Grid brand assets", exact: true })).toBeVisible();
    await expect(page.getByRole("link", { name: "Download the complete brand kit (ZIP)" })).toHaveAttribute("href", "/brand-assets-review/kit");
    await expect(page.locator('meta[name="robots"]')).toHaveAttribute("content", /noindex/);
    const browserIcon = page.getByRole("img", { name: "Browser icon", exact: true });
    expect(await browserIcon.getAttribute("src")).toBe("/brand/favicon.svg");
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1)).toBe(true);
  }
  const zip = await request.get("/brand-assets-review/kit");
  expect(zip.status()).toBe(200);
  expect(zip.headers()["cache-control"]).toContain("no-store");
  expect(zip.headers()["content-type"]).toBe("application/zip");
  expect((await zip.body()).subarray(0, 2).toString()).toBe("PK");
});
