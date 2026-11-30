import { pluginModuleFederation } from "@module-federation/rsbuild-plugin";
import { defineConfig } from "@rsbuild/core";
import { pluginReact } from "@rsbuild/plugin-react";
import { dependencies } from "./package.json";

// Docs: https://rsbuild.rs/config/
export default defineConfig(({ command }) => ({
	plugins: [
		pluginReact(),
		pluginModuleFederation({
			name: "bookings",
			exposes: {
				"./App": "./src/App.tsx",
			},
			shared: {
				react: {
					singleton: true,
					requiredVersion: dependencies.react,
				},
				"react-dom": {
					singleton: true,
					requiredVersion: dependencies["react-dom"],
				},
			},
			dts: false,
		}),
	],
	// Production chunks are served from this app's folder on GitHub Pages.
	output: { assetPrefix: "/rental-mfe/bookings/" },
	// No index.html in production: on Pages, /rental-mfe/bookings must fall
	// through to the shell's 404.html (its /bookings route), not open this
	// remote standalone. Dev keeps the standalone page on :3002.
	tools: { htmlPlugin: command === "dev" },
	server: { port: 3002, strictPort: true },
}));
