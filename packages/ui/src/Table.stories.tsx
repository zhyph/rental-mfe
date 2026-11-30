import type { Meta, StoryObj } from "@storybook/react";
import { Button } from "./Button";
import { Table } from "./Table";

const items = [
	{ id: "1", name: "Drill", category: "Tools", price: "$100" },
	{ id: "2", name: "Projector", category: "Electronics", price: "$110" },
	{ id: "3", name: "Car", category: "Auto", price: "$150" },
];

const rows = items.map((item) => ({
	...item,
	action: <Button aria-label={`Book ${item.name}`}>Book</Button>,
}));

const meta = {
	component: Table<(typeof rows)[number]>,
	args: {
		caption: "Rental items",
		columns: [
			{ key: "name", header: "Item" },
			{ key: "category", header: "Category" },
			{ key: "price", header: "Per day", align: "end" },
			{ key: "action", header: "Action", align: "end" },
		],
		rows,
	},
} satisfies Meta<typeof Table<(typeof rows)[number]>>;
export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {};
export const Empty: Story = {
	args: { rows: [], empty: 'No items match "xyz".' },
};
