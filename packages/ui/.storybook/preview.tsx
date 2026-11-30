import type { Preview } from "@storybook/react";
import "../src/tokens.css";

// Every story renders twice, light and dark, so both themes are reviewed
// (and checked by the a11y addon) at once. data-theme overrides the OS setting.
const preview: Preview = {
	decorators: [
		(Story) => (
			<div
				style={{
					display: "grid",
					gridTemplateColumns: "repeat(auto-fit, minmax(22rem, 1fr))",
					minHeight: "100vh",
				}}
			>
				{(["light", "dark"] as const).map((theme) => (
					<div
						key={theme}
						data-theme={theme}
						style={{
							padding: "1.5rem",
							background: "var(--color-bg)",
							color: "var(--color-text)",
						}}
					>
						<Story />
					</div>
				))}
			</div>
		),
	],
	parameters: {
		layout: "fullscreen",
		a11y: { test: "error" },
	},
};

export default preview;
