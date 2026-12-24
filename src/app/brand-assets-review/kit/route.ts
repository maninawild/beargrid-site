import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { brandReviewAccess } from "@/lib/brand-review-auth";

export async function GET(request: Request) {
  const headers = {
    "Cache-Control": "private, no-store",
    "X-Robots-Tag": "noindex, nofollow",
  };
  if (brandReviewAccess(request.headers.get("authorization")) !== "granted") {
    return new Response(null, { status: 404, headers });
  }

  const archive = await readFile(join(process.cwd(), "private", "brand-review", "bear-grid-brand-kit.zip"));
  return new Response(new Uint8Array(archive), {
    headers: {
      ...headers,
      "Content-Type": "application/zip",
      "Content-Disposition": 'attachment; filename="bear-grid-brand-kit.zip"',
    },
  });
}
