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
	html: { template: "./index.html", title: "Bookings remote - Rental Desk" },
	output: {
		// Production chunks are served from this app's folder on GitHub Pages.
		assetPrefix: "/rental-mfe/bookings/",
		// Keeps this app's class names apart from the shell's and the other
		// remote's when all three render on one page (see the shell config).
		cssModules: { localIdentName: "bookings__[local]-[hash:base64:6]" },
	},
	server: { port: 3002, strictPort: true },
});
