import fs from "node:fs";

const rootLayout = fs.readFileSync("src/app/layout.tsx", "utf8");
const notFound = fs.readFileSync("src/app/not-found.tsx", "utf8");

for (const [file, source] of [["src/app/layout.tsx", rootLayout], ["src/app/not-found.tsx", notFound]]) {
  if (source.includes('from "next/headers"') || source.includes("from 'next/headers'")) {
    throw new Error(`${file} must stay request-independent so public pages remain static.`);
  }
}

if (fs.existsSync("src/proxy.ts")) {
  const proxy = fs.readFileSync("src/proxy.ts", "utf8");
  if (proxy.includes("x-bear-grid-locale")) {
    throw new Error("Do not restore request-header locale routing; it forces per-request rendering.");
  }
}

console.log("Public rendering cost guard passed.");
