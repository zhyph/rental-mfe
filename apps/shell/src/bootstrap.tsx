import "@rental/ui/tokens.css";
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import App from "./App";
import { reportWebVitals } from "./vitals";

const rootEl = document.getElementById("root");
if (rootEl) {
	const root = createRoot(rootEl);
	root.render(
		<StrictMode>
			<App />
		</StrictMode>,
	);
}

reportWebVitals();
