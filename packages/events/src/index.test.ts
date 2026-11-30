import { expect, test, vi } from "vitest";
import { emit, on } from "./index";

test("on receives the exact payload passed to emit", () => {
	const handler = vi.fn();
	const off = on("item:selected", handler);

	emit("item:selected", { id: "1", name: "Drill" });

	expect(handler).toHaveBeenCalledTimes(1);
	expect(handler).toHaveBeenCalledWith({ id: "1", name: "Drill" });
	off();
});

test("a handler is not called after unsubscribe", () => {
	const handler = vi.fn();
	const off = on("item:selected", handler);
	off();

	emit("item:selected", { id: "1", name: "Drill" });

	expect(handler).not.toHaveBeenCalled();
});
