import { type EventMap, on } from "@rental/events";
import { type FormEvent, useEffect, useState } from "react";
import { type Booking, loadBookings, saveBooking } from "./storage";

type Props = { listOnly?: boolean };

const App = ({ listOnly = false }: Props) => {
	const [bookings, setBookings] = useState(loadBookings);
	const [item, setItem] = useState<EventMap["item:selected"] | null>(null);
	const [from, setFrom] = useState("");
	const [to, setTo] = useState("");
	const [saveFailed, setSaveFailed] = useState(false);

	// on() returns its unsubscribe, which is exactly the cleanup useEffect wants.
	useEffect(() => on("item:selected", setItem), []);

	const submit = (event: FormEvent<HTMLFormElement>) => {
		event.preventDefault();
		if (!item) return;
		const booking: Booking = {
			id: crypto.randomUUID(),
			itemId: item.id,
			itemName: item.name,
			from,
			to,
		};
		try {
			saveBooking(booking);
		} catch {
			setSaveFailed(true);
			return;
		}
		setSaveFailed(false);
		setBookings(loadBookings());
		setItem(null);
		setFrom("");
		setTo("");
	};

	const list = (
		<section aria-labelledby="bookings-heading">
			<h2 id="bookings-heading">Bookings</h2>
			{bookings.length === 0 ? (
				<p>No bookings yet.</p>
			) : (
				<ul>
					{bookings.map((b) => (
						<li key={b.id}>
							{b.itemName}: {b.from} to {b.to}
						</li>
					))}
				</ul>
			)}
		</section>
	);

	if (listOnly) return list;

	return (
		<div>
			<form aria-labelledby="new-booking-heading" onSubmit={submit}>
				<h2 id="new-booking-heading">New booking</h2>
				<p>
					<label htmlFor="booking-item">Item</label>{" "}
					<input
						id="booking-item"
						value={item?.name ?? ""}
						placeholder="Pick an item in the catalog"
						readOnly
					/>
				</p>
				<p>
					<label htmlFor="booking-from">From</label>{" "}
					<input
						id="booking-from"
						type="date"
						value={from}
						onChange={(e) => setFrom(e.target.value)}
						required
					/>
				</p>
				<p>
					<label htmlFor="booking-to">To</label>{" "}
					<input
						id="booking-to"
						type="date"
						value={to}
						min={from}
						onChange={(e) => setTo(e.target.value)}
						required
					/>
				</p>
				{saveFailed && <p role="alert">Could not save the booking.</p>}
				<button type="submit" disabled={!item}>
					Save booking
				</button>
			</form>
			{list}
		</div>
	);
};

export default App;
