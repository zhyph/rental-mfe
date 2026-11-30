import { fireEvent, render, screen } from "@testing-library/react";
import { useState } from "react";
import { expect, test, vi } from "vitest";
import { Modal } from "./Modal";

test("an open modal is a dialog named by its title", () => {
	render(
		<Modal open title="Cancel booking" onClose={() => {}}>
			<p>Body</p>
		</Modal>,
	);
	expect(screen.getByRole("dialog", { name: "Cancel booking" })).toBeTruthy();
});

test("a closed modal is not exposed as a dialog", () => {
	render(
		<Modal open={false} title="Cancel booking" onClose={() => {}}>
			<p>Body</p>
		</Modal>,
	);
	expect(screen.queryByRole("dialog")).toBeNull();
});

test("Escape calls onClose", () => {
	const onClose = vi.fn();
	render(
		<Modal open title="Cancel booking" onClose={onClose}>
			<p>Body</p>
		</Modal>,
	);
	fireEvent.keyDown(screen.getByRole("dialog"), { key: "Escape" });
	expect(onClose).toHaveBeenCalledTimes(1);
});

function Harness({ onClose }: { onClose: () => void }) {
	const [open, setOpen] = useState(true);
	return (
		<Modal
			open={open}
			title="Cancel booking"
			onClose={() => {
				onClose();
				setOpen(false);
			}}
		>
			<p>Body</p>
		</Modal>
	);
}

test("closing through the parent removes the dialog without a second onClose", () => {
	const onClose = vi.fn();
	render(<Harness onClose={onClose} />);
	fireEvent.click(screen.getByRole("button", { name: "Close" }));
	expect(screen.queryByRole("dialog")).toBeNull();
	expect(onClose).toHaveBeenCalledTimes(1);
});
