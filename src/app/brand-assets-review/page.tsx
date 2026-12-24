import type { Metadata } from "next";
import { headers } from "next/headers";
import Image from "next/image";
import { notFound } from "next/navigation";
import { brandAssets } from "@/data/brand";
import { brandReviewAccess } from "@/lib/brand-review-auth";
import styles from "./brand-assets-review.module.css";

export const metadata: Metadata = {
  title: "Bear Grid Brand Assets",
  description: "Approved Bear Grid logo, app icons and social previews.",
  robots: { index: false, follow: false, nocache: true },
};

type Asset = { url: string; label: string; format: string; width: number; height: number };
type Download = { url: string; format: string };

function AssetPreview({ asset, downloads = [asset], label, mode = "lockup", dark = false }: {
  asset: Asset;
  downloads?: Download[];
  label: string;
  mode?: "mark" | "lockup" | "stacked" | "icon" | "social";
  dark?: boolean;
}) {
  const appearance = [styles.sample, styles[mode], dark && styles.dark].filter(Boolean).join(" ");
  return (
    <figure className={styles.asset}>
      <div className={appearance}>
        <Image src={asset.url} width={asset.width} height={asset.height} alt={label} unoptimized />
      </div>
      <figcaption className={styles.caption}>
        <strong>{label}</strong>
        <span className={styles.downloads}>
          {downloads.map(({ url, format }) => <a key={url} href={url} download aria-label={"Download " + label + " (" + format.toUpperCase() + ")"}>{format.toUpperCase()}</a>)}
        </span>
      </figcaption>
    </figure>
  );
}

export default async function BrandAssetsReviewPage() {
  if (brandReviewAccess((await headers()).get("authorization")) !== "granted") notFound();

  const a = brandAssets;
  return (
    <main className={styles.page} lang="en">
      <div className={styles.container}>
        <header className={styles.hero}>
          <p className="company-eyebrow">Private gallery · Approved assets</p>
          <h1>Bear Grid brand assets</h1>
          <p>The hexagonal bear is the current Bear Grid mark. Use the dark artwork on light surfaces and the inverse artwork on dark surfaces.</p>
          <a className={styles.manifest} href="/brand-assets-review/kit" download>Download the complete brand kit (ZIP)</a>
          <a className={styles.manifest} href="/brand/asset-manifest.json" download>Download the asset manifest</a>
        </header>

        <section className={styles.section} aria-labelledby="brand-logos">
          <h2 id="brand-logos">Marks and lockups</h2>
          <div className={styles.grid}>
            <AssetPreview asset={a.horizontal} downloads={[a.horizontal, a.horizontalPng]} label="Horizontal · on light" />
            <AssetPreview asset={a.horizontalInverse} downloads={[a.horizontalInverse, a.horizontalInversePng]} label="Horizontal · on dark" dark />
            <AssetPreview asset={a.mark} downloads={[a.mark, a.markPng]} label="Mark · on light" mode="mark" />
            <AssetPreview asset={a.markInverse} downloads={[a.markInverse, a.markInversePng]} label="Mark · on dark" mode="mark" dark />
            <AssetPreview asset={a.stacked} downloads={[a.stacked, a.stackedPng]} label="Stacked · on light" mode="stacked" />
            <AssetPreview asset={a.stackedInverse} downloads={[a.stackedInverse, a.stackedInversePng]} label="Stacked · on dark" mode="stacked" dark />
            <AssetPreview asset={a.wordmark} downloads={[a.wordmark, a.wordmarkPng]} label="Wordmark · on light" />
            <AssetPreview asset={a.wordmarkInverse} downloads={[a.wordmarkInverse, a.wordmarkInversePng]} label="Wordmark · on dark" dark />
          </div>
        </section>

        <section className={styles.section} aria-labelledby="brand-icons">
          <h2 id="brand-icons">Browser and app icons</h2>
          <p className={styles.note}>Browser icons and the Organization logo have transparent backgrounds. App icons include a solid background for home screens.</p>
          <div className={styles.grid}>
            <AssetPreview asset={a.favicon} downloads={[a.favicon, a.ico]} label="Browser icon" mode="icon" />
            {[a.favicon16, a.favicon32, a.favicon48, a.apple, a.app192, a.app512, a.maskable, a.organization].map((asset) =>
              <AssetPreview key={asset.url} asset={asset} label={asset.label} mode="icon" />
            )}
          </div>
        </section>

        <section className={styles.section} aria-labelledby="brand-social">
          <h2 id="brand-social">Link previews</h2>
          <div className={styles.grid}>
            <AssetPreview asset={a.openGraph} label="Open Graph · 1200×630" mode="social" />
            <AssetPreview asset={a.twitter} label="X · 1200×600" mode="social" />
          </div>
        </section>
      </div>
    </main>
  );
}
