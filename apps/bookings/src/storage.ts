export type Booking = {
	id: string;
	itemId: string;
	itemName: string;
	from: string;
	to: string;
};

const KEY = "rental:bookings";

// Missing, corrupted or blocked storage reads as "no bookings" instead of crashing.
// ponytail: no per-entry shape check; add one if other code writes this key.
export function loadBookings(): Booking[] {
	try {
		const parsed: unknown = JSON.parse(localStorage.getItem(KEY) ?? "[]");
		return Array.isArray(parsed) ? parsed : [];
	} catch {
		return [];
	}
}

// Throws if storage is full or blocked; the caller tells the user.
export function saveBooking(booking: Booking): void {
	localStorage.setItem(KEY, JSON.stringify([...loadBookings(), booking]));
}
