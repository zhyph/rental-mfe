import { pluginModuleFederation } from "@module-federation/rsbuild-plugin";
import { defineConfig } from "@rsbuild/core";
import { pluginReact } from "@rsbuild/plugin-react";
import { dependencies } from "./package.json";

// Docs: https://rsbuild.rs/config/
export default defineConfig({
	plugins: [
		pluginReact(),
		pluginModuleFederation({
			name: "catalog",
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
	output: { assetPrefix: "/rental-mfe/catalog/" },
	server: { port: 3001, strictPort: true },
});
