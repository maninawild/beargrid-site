import assert from "node:assert/strict";
import { existsSync } from "node:fs";

const name = "bear-grid-brand-kit.zip";
assert.ok(existsSync("private/brand-review/" + name), "Generate the private brand kit with npm run brand:generate.");
assert.ok(!existsSync("public/brand-assets/" + name), "The complete brand kit must stay outside the public directory.");
