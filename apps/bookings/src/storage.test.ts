import { afterEach, expect, test, vi } from "vitest";
import { loadBookings, saveBooking } from "./storage";

afterEach(() => {
	vi.restoreAllMocks();
	localStorage.clear();
});

test("returns [] when nothing is stored", () => {
	expect(loadBookings()).toEqual([]);
});

test("returns [] when the stored value is corrupted", () => {
	localStorage.setItem("rental:bookings", "{not json");
	expect(loadBookings()).toEqual([]);
});

test("returns [] when the stored JSON is not a list", () => {
	localStorage.setItem("rental:bookings", "null");
	expect(loadBookings()).toEqual([]);
});

test("returns [] when localStorage throws", () => {
	vi.spyOn(Storage.prototype, "getItem").mockImplementation(() => {
		throw new DOMException("denied", "SecurityError");
	});
	expect(loadBookings()).toEqual([]);
});

test("saveBooking appends to what loadBookings returns", () => {
	const booking = {
		id: "b1",
		itemId: "1",
		itemName: "Drill",
		from: "2026-12-01",
		to: "2026-12-03",
	};
	saveBooking(booking);
	expect(loadBookings()).toEqual([booking]);
});
