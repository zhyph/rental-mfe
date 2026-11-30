import type { Meta, StoryObj } from "@storybook/react";
import { useState } from "react";
import { Button } from "./Button";
import { Modal } from "./Modal";

// Opens from a button so focus return can be checked: close with Escape or
// the Close button and focus lands back on "Open dialog".
function ModalDemo({ title }: { title: string }) {
	const [open, setOpen] = useState(false);
	return (
		<>
			<Button variant="primary" onClick={() => setOpen(true)}>
				Open dialog
			</Button>
			<Modal open={open} title={title} onClose={() => setOpen(false)}>
				<p style={{ margin: 0 }}>
					The booking for Projector, 3 to 5 December, will be removed.
				</p>
			</Modal>
		</>
	);
}

const meta = {
	component: ModalDemo,
	args: { title: "Cancel booking" },
} satisfies Meta<typeof ModalDemo>;
export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {};
