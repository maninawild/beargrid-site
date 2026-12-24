import type { Metadata } from "next";

export const metadata: Metadata = {
  icons: {
    icon: [
      { url: "/legacy-favicon.ico", sizes: "any" },
      { url: "/legacy-brand/icon.svg", type: "image/svg+xml" },
      { url: "/legacy-brand/icon-192.png", type: "image/png", sizes: "192x192" },
      { url: "/legacy-brand/icon-512.png", type: "image/png", sizes: "512x512" },
    ],
    apple: [{ url: "/legacy-brand/apple-touch-icon.png", sizes: "180x180", type: "image/png" }],
  },
};

export default function OriginalPlatformLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return children;
}
