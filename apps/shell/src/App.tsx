import { loadRemote } from "@module-federation/enhanced/runtime";
import type { ComponentType } from "react";
import { BrowserRouter, NavLink, Route, Routes } from "react-router";
import "./App.css";
import { Remote, RemoteBoundary } from "./RemoteBoundary";

// loadRemote instead of import("catalog/App"): the bundler caches a failed
// static remote import for the page's lifetime, so Retry could never recover.
const loadApp = (id: string) => () =>
	loadRemote<{ default: ComponentType }>(id).then((mod) => {
		if (!mod) throw new Error(`${id} did not load`);
		return mod;
	});

const loadCatalog = loadApp("catalog/App");

const App = () => {
	return (
		<BrowserRouter>
			<header>
				<nav aria-label="Main">
					<NavLink to="/">Catalog</NavLink>
				</nav>
				<p>Signed in as Demo</p>
			</header>
			<main>
				<Routes>
					<Route
						path="/"
						element={
							<RemoteBoundary name="catalog">
								<Remote load={loadCatalog} />
							</RemoteBoundary>
						}
					/>
				</Routes>
			</main>
		</BrowserRouter>
	);
};

export default App;
