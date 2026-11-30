import type { Meta, StoryObj } from "@storybook/react";
import { Input } from "./Input";

const meta = {
	component: Input,
	args: { label: "Filter", placeholder: "Name or category" },
} satisfies Meta<typeof Input>;
export default meta;

type Story = StoryObj<typeof meta>;

export const Text: Story = {};
export const WithHint: Story = {
	args: { hint: "Matches item names and categories." },
};
export const DateField: Story = {
	args: { label: "From", type: "date", placeholder: undefined },
};
export const ReadOnly: Story = {
	args: { label: "Item", value: "Projector", readOnly: true },
};
