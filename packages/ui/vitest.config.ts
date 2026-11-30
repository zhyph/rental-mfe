import { defineConfig } from "vitest/config";

export default defineConfig({
	// globals lets Testing Library clean up the DOM after each test.
	test: {
		environment: "jsdom",
		globals: true,
		setupFiles: ["./vitest.setup.ts"],
	},
});
