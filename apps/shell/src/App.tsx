import { loadRemote } from "@module-federation/enhanced/runtime";
import type { ComponentType } from "react";
import { BrowserRouter, Link, NavLink, Route, Routes } from "react-router";
import styles from "./App.module.css";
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

const navClass = ({ isActive }: { isActive: boolean }) =>
	isActive ? `${styles.navLink} ${styles.active}` : styles.navLink;

const App = () => {
	return (
		// "" in dev, "/rental-mfe" in production (trailing slash removed by Rsbuild).
		<BrowserRouter basename={import.meta.env.ASSET_PREFIX || "/"}>
			<a href="#main" className={styles.skip}>
				Skip to content
			</a>
			<header className={styles.header}>
				<div className={styles.bar}>
					<p className={styles.brand}>
						<span className={styles.mark} aria-hidden="true" />
						Rental Desk
					</p>
					<nav aria-label="Main" className={styles.nav}>
						<NavLink to="/" end className={navClass}>
							Catalog
						</NavLink>
						<NavLink to="/reservations" className={navClass}>
							Reservations
						</NavLink>
					</nav>
					<p className={styles.user}>
						Signed in as <strong>Demo</strong>
					</p>
				</div>
			</header>
			<main id="main" className={styles.main}>
				<Routes>
					<Route
						path="/"
						element={
							<>
								<h1 className={styles.srOnly}>Catalog and booking</h1>
								<div className={styles.panels}>
									<RemoteBoundary name="catalog">
										<Remote name="catalog" load={loadCatalog} props={{}} />
									</RemoteBoundary>
									<RemoteBoundary name="bookings">
										<Remote name="bookings" load={loadBookings} props={{}} />
									</RemoteBoundary>
								</div>
							</>
						}
					/>
					<Route
						path="/reservations"
						element={
							<>
								<h1 className={styles.srOnly}>Reservations</h1>
								<div className={styles.single}>
									<RemoteBoundary name="bookings">
										<Remote
											name="bookings"
											load={loadBookings}
											props={{ listOnly: true }}
										/>
									</RemoteBoundary>
								</div>
							</>
						}
					/>
					<Route
						path="*"
						element={
							<div className={styles.notFound}>
								<h1>Page not found</h1>
								<p>
									This address has no page.{" "}
									<Link to="/">Go to the catalog</Link>.
								</p>
							</div>
						}
					/>
				</Routes>
			</main>
		</BrowserRouter>
	);
};

export default App;
