import { lazy, Suspense } from "react";
import "./App.css";

const CatalogApp = lazy(() => import("catalog/App"));

const App = () => {
	return (
		<Suspense fallback="Loading...">
			<CatalogApp />
		</Suspense>
	);
};

export default App;
