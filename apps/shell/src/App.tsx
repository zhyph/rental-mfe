import { loadRemote } from "@module-federation/enhanced/runtime";
import type { ComponentType } from "react";
import { BrowserRouter, NavLink, Route, Routes } from "react-router";
import "./App.css";
import { Remote, RemoteBoundary } from "./RemoteBoundary";

// loadRemote instead of import("catalog/App"): the bundler caches a failed
// static remote import for the page's lifetime, so Retry could never recover.
const loadApp =
	<P extends object = object>(id: string) =>
	() =>
		loadRemote<{ default: ComponentType<P> }>(id).then((mod) => {
			if (!mod) throw new Error(`${id} did not load`);
			return mod;
		});

const loadCatalog = loadApp("catalog/App");
const loadBookings = loadApp<{ listOnly?: boolean }>("bookings/App");

const App = () => {
	return (
		// "" in dev, "/rental-mfe" in production (trailing slash removed by Rsbuild).
		<BrowserRouter basename={import.meta.env.ASSET_PREFIX || "/"}>
			<header>
				<nav aria-label="Main">
					<NavLink to="/">Catalog</NavLink>
					<NavLink to="/bookings">Bookings</NavLink>
				</nav>
				<p>Signed in as Demo</p>
			</header>
			<main>
				<Routes>
					<Route
						path="/"
						element={
							<div className="panels">
								<RemoteBoundary name="catalog">
									<Remote load={loadCatalog} props={{}} />
								</RemoteBoundary>
								<RemoteBoundary name="bookings">
									<Remote load={loadBookings} props={{}} />
								</RemoteBoundary>
							</div>
						}
					/>
					<Route
						path="/bookings"
						element={
							<RemoteBoundary name="bookings">
								<Remote load={loadBookings} props={{ listOnly: true }} />
							</RemoteBoundary>
						}
					/>
				</Routes>
			</main>
		</BrowserRouter>
	);
};

export default App;
