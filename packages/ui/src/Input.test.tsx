import { render, screen } from "@testing-library/react";
import { expect, test } from "vitest";
import { Input } from "./Input";

test("the label is tied to the input", () => {
	render(<Input label="Filter" />);
	const input = screen.getByLabelText("Filter");
	expect(input.tagName).toBe("INPUT");
});

test("two inputs with the same label get distinct ids", () => {
	render(
		<>
			<Input label="From" />
			<Input label="From" />
		</>,
	);
	const [a, b] = screen.getAllByLabelText("From");
	expect(a?.id).toBeTruthy();
	expect(a?.id).not.toBe(b?.id);
});

test("a hint describes the input", () => {
	render(<Input label="Filter" hint="Name or category" />);
	const input = screen.getByLabelText("Filter");
	const hintId = input.getAttribute("aria-describedby");
	expect(hintId && document.getElementById(hintId)?.textContent).toBe(
		"Name or category",
	);
});
