import { pluginModuleFederation } from "@module-federation/rsbuild-plugin";
import { defineConfig } from "@rsbuild/core";
import { pluginReact } from "@rsbuild/plugin-react";

// Docs: https://rsbuild.rs/config/
export default defineConfig({
	plugins: [
		pluginReact(),
		pluginModuleFederation({
			name: "catalog",
			exposes: {
				"./App": "./src/App.tsx",
			},
			shared: ["react", "react-dom"],
			dts: false,
		}),
	],
	server: { port: 3001, strictPort: true },
});
