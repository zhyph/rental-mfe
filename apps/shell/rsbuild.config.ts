import { pluginModuleFederation } from "@module-federation/rsbuild-plugin";
import { defineConfig } from "@rsbuild/core";
import { pluginReact } from "@rsbuild/plugin-react";
import { dependencies } from "./package.json";

// Production manifests come from the environment (see .github/workflows/shell.yml).
// A production build without them must fail: a silent localhost fallback ships
// a shell that loads nothing for anyone but the person who built it.
function remoteUrl(variable: string, devDefault: string, command: string) {
	const value = process.env[variable];
	if (value) return value;
	if (command === "build") {
		throw new Error(
			`${variable} is not set. Production builds need the deployed manifest URL, e.g.\n` +
				`  ${variable}=https://<owner>.github.io/rental-mfe/<app>/mf-manifest.json pnpm --filter @rental/shell build`,
		);
	}
	return devDefault;
}

// Docs: https://rsbuild.rs/config/
export default defineConfig(({ command }) => ({
	plugins: [
		pluginReact(),
		pluginModuleFederation({
			name: "shell",
			remotes: {
				catalog: `catalog@${remoteUrl("PUBLIC_CATALOG_URL", "http://localhost:3001/mf-manifest.json", command)}`,
				bookings: `bookings@${remoteUrl("PUBLIC_BOOKINGS_URL", "http://localhost:3002/mf-manifest.json", command)}`,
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
	html: { template: "./index.html", title: "Rental Desk" },
	output: {
		// The router reads this back as import.meta.env.ASSET_PREFIX for its basename.
		assetPrefix: "/rental-mfe/",
		// Every app compiles @rental/ui itself, so without a prefix two apps emit
		// the same class name for the same file and a version skew between them
		// restyles each other's components.
		cssModules: { localIdentName: "shell__[local]-[hash:base64:6]" },
	},
	server: { port: 3000, strictPort: true },
}));
