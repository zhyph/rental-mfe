import { fireEvent, render, screen } from "@testing-library/react";
import { beforeEach, expect, test, vi } from "vitest";
import { Remote, RemoteBoundary } from "./RemoteBoundary";

let fail = true;
const Child = () => {
	if (fail) throw new Error("remote down");
	return <p>catalog content</p>;
};

beforeEach(() => {
	// React logs every caught render error; keep the test output readable.
	vi.spyOn(console, "error").mockImplementation(() => {});
});

test("shows an alert when the child throws, and Retry renders the child again", () => {
	fail = true;
	render(
		<RemoteBoundary name="catalog">
			<Child />
		</RemoteBoundary>,
	);
	expect(screen.getByRole("alert").textContent).toContain(
		"catalog is unavailable",
	);

	fail = false;
	fireEvent.click(screen.getByRole("button", { name: "Retry" }));
	expect(screen.getByText("catalog content")).toBeTruthy();
	expect(screen.queryByRole("alert")).toBeNull();
});

test("Retry requests a failed lazy remote again", async () => {
	const load = vi
		.fn<() => Promise<{ default: () => React.JSX.Element }>>()
		.mockRejectedValueOnce(new Error("manifest 404"))
		.mockResolvedValue({ default: () => <p>catalog content</p> });

	render(
		<RemoteBoundary name="catalog">
			<Remote load={load} props={{}} />
		</RemoteBoundary>,
	);
	await screen.findByRole("alert");

	fireEvent.click(screen.getByRole("button", { name: "Retry" }));
	await screen.findByText("catalog content");
	expect(load).toHaveBeenCalledTimes(2);
});
