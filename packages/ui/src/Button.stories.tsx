import type { Meta, StoryObj } from "@storybook/react";
import { Button } from "./Button";

const meta = {
	component: Button,
	args: { children: "Save booking" },
} satisfies Meta<typeof Button>;
export default meta;

type Story = StoryObj<typeof meta>;

export const Primary: Story = { args: { variant: "primary" } };
export const Secondary: Story = {
	args: { variant: "secondary", children: "Book" },
};
export const Disabled: Story = { args: { variant: "primary", disabled: true } };
