import { pluginModuleFederation } from "@module-federation/rsbuild-plugin";
import { defineConfig } from "@rsbuild/core";
import { pluginReact } from "@rsbuild/plugin-react";

// Docs: https://rsbuild.rs/config/
export default defineConfig({
	plugins: [
		pluginReact(),
		pluginModuleFederation({
			name: "shell",
			remotes: {
				catalog: "catalog@http://localhost:3001/mf-manifest.json",
			},
			shared: ["react", "react-dom"],
			dts: false,
		}),
	],
	server: { port: 3000, strictPort: true },
});
