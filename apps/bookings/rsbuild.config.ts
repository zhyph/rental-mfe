import { pluginModuleFederation } from "@module-federation/rsbuild-plugin";
import { defineConfig } from "@rsbuild/core";
import { pluginReact } from "@rsbuild/plugin-react";
import { dependencies } from "./package.json";

// Docs: https://rsbuild.rs/config/
export default defineConfig({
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
	server: { port: 3002, strictPort: true },
});
