import { emit } from "@rental/events";
import { Button, Card, Input, Table } from "@rental/ui";
import { useState } from "react";
import styles from "./App.module.css";
import items from "./items.json";

const price = new Intl.NumberFormat("en-US", {
	style: "currency",
	currency: "USD",
	maximumFractionDigits: 0,
});

const App = () => {
	const [filter, setFilter] = useState("");
	const query = filter.trim().toLowerCase();
	const visible = items.filter(
		({ name, category }) =>
			name.toLowerCase().includes(query) ||
			category.toLowerCase().includes(query),
	);

	const rows = visible.map(({ id, name, category, pricePerDay }) => ({
		id,
		name,
		category: <span className={styles.category}>{category}</span>,
		price: price.format(pricePerDay),
		action: (
			<Button
				aria-label={`Book ${name}`}
				onClick={() => emit("item:selected", { id, name })}
			>
				Book
			</Button>
		),
	}));

	return (
		<Card
			title="Catalog"
			meta={
				<span aria-live="polite">
					{visible.length === items.length
						? `${items.length} items`
						: `${visible.length} of ${items.length} items`}
				</span>
			}
		>
			<Input
				label="Filter"
				type="search"
				placeholder="Name or category"
				value={filter}
				onChange={(e) => setFilter(e.target.value)}
				className={styles.filter}
			/>
			<Table
				caption="Rental items"
				hideCaption
				columns={[
					{ key: "name", header: "Item" },
					{ key: "category", header: "Category" },
					{ key: "price", header: "Per day", align: "end" },
					{ key: "action", header: "Action", align: "end" },
				]}
				rows={rows}
				empty={`No items match "${filter.trim()}".`}
			/>
		</Card>
	);
};

export default App;
