import React from "react";
import "./App.css";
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
		<div className="content">
			<label id="filter-label" htmlFor="filter-inp">
				Filter
			</label>
			<input
				id="filter-inp"
				value={filter}
				onChange={(e) => setFilter(e.target.value)}
			/>
			<ul style={{ listStyle: "none" }}>
				{items
					.filter(
						({ name, category }) =>
							name.toLowerCase().includes(filter.toLowerCase()) ||
							category.toLowerCase().includes(filter.toLowerCase()),
					)
					.map(({ id, name, category }) => (
						<li key={id}>
							Name: {name} Category: {category}
						</li>
					))}
			</ul>
		</div>
	);
};

export default App;
