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
			<Remote name="catalog" load={load} props={{}} />
		</RemoteBoundary>,
	);
	await screen.findByRole("alert");

	fireEvent.click(screen.getByRole("button", { name: "Retry" }));
	await screen.findByText("catalog content");
	expect(load).toHaveBeenCalledTimes(2);
});

test("while a remote loads, a status names it", async () => {
	let resolve: (mod: { default: () => React.JSX.Element }) => void = () => {};
	const load = () =>
		new Promise<{ default: () => React.JSX.Element }>((r) => {
			resolve = r;
		});
	render(
		<RemoteBoundary name="catalog">
			<Remote name="catalog" load={load} props={{}} />
		</RemoteBoundary>,
	);
	expect((await screen.findByRole("status")).textContent).toBe(
		"Loading catalog",
	);
	resolve({ default: () => <p>catalog content</p> });
	await screen.findByText("catalog content");
	expect(screen.queryByRole("status")).toBeNull();
});

const remote = (text: string) => () =>
	Promise.resolve({ default: () => <p>{text}</p> });
const loadCatalogOk = remote("catalog content");
const loadBookingsOk = remote("bookings content");

test("rendering another remote in the same position loads that remote", async () => {
	const { rerender } = render(
		<RemoteBoundary name="catalog">
			<Remote name="catalog" load={loadCatalogOk} props={{}} />
		</RemoteBoundary>,
	);
	await screen.findByText("catalog content");

	rerender(
		<RemoteBoundary name="bookings">
			<Remote name="bookings" load={loadBookingsOk} props={{}} />
		</RemoteBoundary>,
	);
	await screen.findByText("bookings content");
	expect(screen.queryByText("catalog content")).toBeNull();
});

test("a failure does not carry over to another remote in the same position", async () => {
	const failing = () => Promise.reject(new Error("manifest 404"));
	const { rerender } = render(
		<RemoteBoundary name="catalog">
			<Remote name="catalog" load={failing} props={{}} />
		</RemoteBoundary>,
	);
	await screen.findByRole("alert");

	rerender(
		<RemoteBoundary name="bookings">
			<Remote name="bookings" load={loadBookingsOk} props={{}} />
		</RemoteBoundary>,
	);
	await screen.findByText("bookings content");
	expect(screen.queryByRole("alert")).toBeNull();
});
