import { pluginModuleFederation } from "@module-federation/rsbuild-plugin";
import { defineConfig } from "@rsbuild/core";
import { pluginReact } from "@rsbuild/plugin-react";
import { dependencies } from "./package.json";

// Docs: https://rsbuild.rs/config/
export default defineConfig({
	plugins: [
		pluginReact(),
		pluginModuleFederation({
			name: "shell",
			remotes: {
				catalog: "catalog@http://localhost:3001/mf-manifest.json",
				bookings: "bookings@http://localhost:3002/mf-manifest.json",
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
	server: { port: 3000, strictPort: true },
});
