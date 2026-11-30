import type { Meta, StoryObj } from "@storybook/react";
import { Card } from "./Card";

const meta = {
	component: Card,
	args: {
		title: "Catalog",
		meta: "8 items",
		children: <p style={{ margin: 0 }}>Card content goes here.</p>,
	},
} satisfies Meta<typeof Card>;
export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
	parameters: {
		// The preview renders each story twice (light and dark), so two regions
		// share the name "Catalog" here. In an app each Card title is unique.
		a11y: {
			config: { rules: [{ id: "landmark-unique", enabled: false }] },
		},
	},
};
