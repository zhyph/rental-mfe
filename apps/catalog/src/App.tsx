import { emit } from "@rental/events";
import React from "react";
import itemsJ from "./items.json";

type Item = {
	id: string;
	name: string;
	category: string;
	pricePerDay: number;
};

const App = () => {
	const items: Item[] = itemsJ;
	const [filter, setFilter] = React.useState("");

	return (
		<section aria-labelledby="catalog-heading">
			<h2 id="catalog-heading">Catalog</h2>
			<label id="filter-label" htmlFor="filter-inp">
				Filter
			</label>
			<input
				id="filter-inp"
				value={filter}
				onChange={(e) => setFilter(e.target.value)}
			/>
			<ul>
				{items
					.filter(
						({ name, category }) =>
							name.toLowerCase().includes(filter.toLowerCase()) ||
							category.toLowerCase().includes(filter.toLowerCase()),
					)
					.map(({ id, name, category }) => (
						<li key={id}>
							{name} ({category}){" "}
							<button
								type="button"
								aria-label={`Book ${name}`}
								onClick={() => emit("item:selected", { id, name })}
							>
								Book
							</button>
						</li>
					))}
			</ul>
		</section>
	);
};

export default App;
