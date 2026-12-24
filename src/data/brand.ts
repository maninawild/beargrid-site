import brandManifest from "../../public/brand/asset-manifest.json";

export const brand = brandManifest;
export const brandAssets = brand.assets;

export const socialImages = {
  openGraph: {
    url: brandAssets.openGraph.url,
    width: brandAssets.openGraph.width,
    height: brandAssets.openGraph.height,
    alt: "Bear Grid",
  },
  twitter: {
    url: brandAssets.twitter.url,
    width: brandAssets.twitter.width,
    height: brandAssets.twitter.height,
    alt: "Bear Grid",
  },
};
