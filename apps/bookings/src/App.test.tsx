import { emit } from "@rental/events";
import { act, render, screen } from "@testing-library/react";
import { afterEach, expect, test, vi } from "vitest";
import App from "./App";

afterEach(() => {
	vi.restoreAllMocks();
});

const selectDrill = () =>
	act(() => emit("item:selected", { id: "1", name: "Drill" }));

test("item:selected prefills the form", () => {
	render(<App />);
	selectDrill();
	expect(screen.getByLabelText("Item")).toHaveProperty("value", "Drill");
});

test("after unmount and remount, one emit reaches exactly one listener", () => {
	const add = vi.spyOn(window, "addEventListener");
	const remove = vi.spyOn(window, "removeEventListener");
	const active = () =>
		add.mock.calls.filter(([type]) => type === "item:selected").length -
		remove.mock.calls.filter(([type]) => type === "item:selected").length;

	render(<App />).unmount();
	render(<App />);
	selectDrill();

	expect(active()).toBe(1);
	expect(screen.getByLabelText("Item")).toHaveProperty("value", "Drill");
});

test("item:selected moves focus to the first date", () => {
	render(<App />);
	selectDrill();
	expect(document.activeElement).toBe(screen.getByLabelText("From"));
});
