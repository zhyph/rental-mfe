import { on } from "@rental/events";
import { fireEvent, render, screen } from "@testing-library/react";
import { expect, test, vi } from "vitest";
import App from "./App";

test("Book emits item:selected with that item's id and name", () => {
	const handler = vi.fn();
	const off = on("item:selected", handler);
	render(<App />);

	fireEvent.click(screen.getByRole("button", { name: "Book Projector" }));

	expect(handler).toHaveBeenCalledTimes(1);
	expect(handler).toHaveBeenCalledWith({ id: "2", name: "Projector" });
	off();
});
