import { timingSafeEqual } from "node:crypto";

export function brandReviewAccess(authorization: string | null) {
  const password = process.env.BEAR_GRID_BRAND_REVIEW_PASSWORD;
  if (!password || !/^[A-Za-z0-9_-]{32,128}$/.test(password)) return "unconfigured";

  const token = authorization?.match(/^Basic ([A-Za-z0-9+/]+={0,2})$/i)?.[1];
  if (!token) return "denied";

  const supplied = Buffer.from(token, "base64");
  const expected = Buffer.from("beargrid:" + password, "utf8");
  return supplied.length === expected.length && timingSafeEqual(supplied, expected)
    ? "granted" : "denied";
}
