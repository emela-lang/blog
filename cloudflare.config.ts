import { defineConfig } from "cf/config";

// The domain is not here: it belongs to the Terraform of the account.
export default defineConfig({
	worker: {
		name: "emela-blog",
		compatibilityDate: "2026-10-01",
		assets: { notFoundHandling: "404-page" },
		// As in the Terraform: only the domain serves the site, and workers.dev the Previews.
		workersDev: false,
		previewUrls: true,
	},
});
