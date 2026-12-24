import { test } from "@playwright/test";

export const brandReviewTest = test.extend({
  httpCredentials: async ({ baseURL }, provide) => {
    const password = process.env.BEAR_GRID_BRAND_REVIEW_PASSWORD;
    if (!password || !baseURL) throw new Error("The review tests require a configured test password and base URL.");
    await provide({ username: "beargrid", password, origin: new URL(baseURL).origin });
  },
});
