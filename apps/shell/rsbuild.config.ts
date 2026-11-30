import { pluginModuleFederation } from "@module-federation/rsbuild-plugin";
import { defineConfig } from "@rsbuild/core";
import { pluginReact } from "@rsbuild/plugin-react";
import { dependencies } from "./package.json";

// Production builds set these to the deployed manifests (see .github/workflows/shell.yml).
const catalogUrl =
	process.env.PUBLIC_CATALOG_URL ?? "http://localhost:3001/mf-manifest.json";
const bookingsUrl =
	process.env.PUBLIC_BOOKINGS_URL ?? "http://localhost:3002/mf-manifest.json";

// Docs: https://rsbuild.rs/config/
export default defineConfig({
	plugins: [
		pluginReact(),
		pluginModuleFederation({
			name: "shell",
			remotes: {
				catalog: `catalog@${catalogUrl}`,
				bookings: `bookings@${bookingsUrl}`,
			},
			shareStrategy: "loaded-first",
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
	// The router reads this back as import.meta.env.ASSET_PREFIX for its basename.
	output: { assetPrefix: "/rental-mfe/" },
	server: { port: 3000, strictPort: true },
});
