import { type EventMap, on } from "@rental/events";
import { Button, Card, Input, Table } from "@rental/ui";
import { type FormEvent, useEffect, useRef, useState } from "react";
import styles from "./App.module.css";
import { type Booking, loadBookings, saveBooking } from "./storage";

type Props = { listOnly?: boolean };

const BookingTable = ({ bookings }: { bookings: Booking[] }) => (
	<Table
		caption="Saved bookings"
		hideCaption
		columns={[
			{ key: "itemName", header: "Item" },
			{ key: "from", header: "From" },
			{ key: "to", header: "To" },
		]}
		rows={bookings}
		empty="No bookings yet. Saved bookings appear here."
	/>
);

const App = ({ listOnly = false }: Props) => {
	const [bookings, setBookings] = useState(loadBookings);
	const [item, setItem] = useState<EventMap["item:selected"] | null>(null);
	const [from, setFrom] = useState("");
	const [to, setTo] = useState("");
	const [saveFailed, setSaveFailed] = useState(false);

	const fromRef = useRef<HTMLInputElement>(null);

	// on() returns its unsubscribe, which is exactly the cleanup useEffect wants.
	// Moving focus to the first date answers the Book click: keyboard users
	// skip the rest of the catalog, and on narrow screens the form scrolls in.
	useEffect(
		() =>
			on("item:selected", (selected) => {
				setItem(selected);
				fromRef.current?.focus();
			}),
		[],
	);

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

	const count = (
		<span>
			{bookings.length} {bookings.length === 1 ? "booking" : "bookings"}
		</span>
	);

	if (listOnly) {
		return (
			<Card title="Saved bookings" meta={count}>
				<BookingTable bookings={bookings} />
			</Card>
		);
	}

	return (
		<div className={styles.stack}>
			<Card title="New booking">
				<form className={styles.form} onSubmit={submit}>
					<Input
						label="Item"
						value={item?.name ?? ""}
						placeholder="Pick an item in the catalog"
						readOnly
					/>
					<div className={styles.dates}>
						<Input
							ref={fromRef}
							label="From"
							type="date"
							value={from}
							onChange={(e) => setFrom(e.target.value)}
							required
						/>
						<Input
							label="To"
							type="date"
							value={to}
							min={from}
							onChange={(e) => setTo(e.target.value)}
							required
						/>
					</div>
					{saveFailed && (
						<p role="alert" className={styles.error}>
							Could not save the booking. This browser is blocking or out of
							storage.
						</p>
					)}
					<Button type="submit" variant="primary" disabled={!item}>
						Save booking
					</Button>
				</form>
			</Card>
			<Card title="Bookings" meta={count}>
				<BookingTable bookings={bookings} />
			</Card>
		</div>
	);
};

export default App;
