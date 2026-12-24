import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  poweredByHeader: false,
  async headers() {
    // Preserve static rendering. Next's inline bootstrap still requires inline scripts.
    const headers = [
      { key: "X-Content-Type-Options", value: "nosniff" },
      { key: "X-Frame-Options", value: "DENY" },
      { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
      { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
    ];
    if (process.env.NODE_ENV === "production") {
      headers.push({
        key: "Content-Security-Policy",
        value: [
          "default-src 'self'",
          "script-src 'self' 'unsafe-inline'",
          "style-src 'self' 'unsafe-inline'",
          "img-src 'self' data: blob:",
          "font-src 'self' data:",
          "object-src 'none'",
          "frame-ancestors 'none'",
          "base-uri 'none'",
          "form-action 'self'",
        ].join("; "),
      });
    }
    return [{ source: "/:path*", headers }];
  },
  outputFileTracingIncludes: {
    "/brand-assets-review/kit": ["./private/brand-review/bear-grid-brand-kit.zip"],
  },
  async redirects() {
    return [
      {
        source: "/:path*",
        has: [{ type: "host", value: "beargrid-site.vercel.app" }],
        destination: "https://beargridsolutions.com/:path*",
        permanent: true,
      },
      {
        source: "/:path*",
        has: [{ type: "host", value: "www.beargridsolutions.com" }],
        destination: "https://beargridsolutions.com/:path*",
        permanent: true,
      },
      { source: "/brand-assets/bear-grid-brand-kit.zip", destination: "/brand-assets-review/kit", permanent: false },
      { source: "/services", destination: "/expertise", permanent: true },
      { source: "/bear-grid-device", destination: "/history/original-platform/bear-device", permanent: true },
      { source: "/copy-of-bear-device", destination: "/history/original-platform/bear-grid-platform", permanent: true },
      { source: "/copy-of-bear-grid-platform", destination: "/history/original-platform/ai-interface", permanent: true },
      { source: "/sectors", destination: "/history/original-platform/use-cases", permanent: true },
      { source: "/solutions", destination: "/history/original-platform/solutions", permanent: true },
      { source: "/about", destination: "/history/original-platform/about", permanent: true },
      { source: "/news", destination: "/history/original-platform/news", permanent: true },
      { source: "/jobs", destination: "/history/original-platform/jobs", permanent: true },
      { source: "/coming-soon-03", destination: "/history/original-platform/coming-soon-03", permanent: true },
      { source: "/copy-of-asp-bear-grid", destination: "/history/original-platform/copy-of-asp-bear-grid", permanent: true },
      { source: "/history/original-platform/contacts", destination: "/contact", permanent: true },
      { source: "/contacts", destination: "/contact", permanent: true },
      { source: "/privacy-policy", destination: "/privacy", permanent: true },
      { source: "/cookie-policy", destination: "/cookies", permanent: true },
      { source: "/technology", destination: "/history", permanent: true },
      { source: "/technology/platform", destination: "/history/original-platform", permanent: true },
      { source: "/history/original-platform/bear-grid-device", destination: "/history/original-platform/bear-device", permanent: true },
      { source: "/history/original-platform/copy-of-bear-device", destination: "/history/original-platform/bear-grid-platform", permanent: true },
      { source: "/history/original-platform/copy-of-bear-grid-platform", destination: "/history/original-platform/ai-interface", permanent: true },
      { source: "/history/original-platform/sectors", destination: "/history/original-platform/use-cases", permanent: true },
    ];
  },
};

export default nextConfig;
