// Used only by Storybook (storybook-react-rsbuild reads it); the apps compile
// this package with their own Rsbuild configs.
import { defineConfig } from "@rsbuild/core";
import { pluginReact } from "@rsbuild/plugin-react";

export default defineConfig({
	plugins: [pluginReact()],
});
