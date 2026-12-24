import { NextResponse, type NextRequest } from "next/server";
import { brandReviewAccess } from "./lib/brand-review-auth";

export function proxy(request: NextRequest) {
  const access = brandReviewAccess(request.headers.get("authorization"));
  const headers = {
    "Cache-Control": "private, no-store",
    "X-Robots-Tag": "noindex, nofollow",
  };
  if (access === "granted") return NextResponse.next({ headers });
  if (access === "unconfigured") return new NextResponse(null, { status: 404, headers });

  return new NextResponse("Brand assets require sign-in.", {
    status: 401,
    headers: {
      ...headers,
      "WWW-Authenticate": 'Basic realm="Bear Grid Brand Assets", charset="UTF-8"',
    },
  });
}

export const config = {
  matcher: "/brand-assets-review/:path*",
};
