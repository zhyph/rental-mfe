// Standalone page for this remote. The shell never runs this file: it loads
// ./App through Module Federation and provides the tokens itself.
import "@rental/ui/tokens.css";
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import App from "./App";

const shellUrl = import.meta.env.PROD
	? "/rental-mfe/"
	: "http://localhost:3000/";

const rootEl = document.getElementById("root");
if (rootEl) {
	const root = createRoot(rootEl);
	root.render(
		<StrictMode>
			<main
				style={{
					maxWidth: "48rem",
					margin: "0 auto",
					padding: "var(--space-5) var(--space-4)",
				}}
			>
				<h1
					style={{
						margin: "0 0 var(--space-4)",
						fontFamily: "var(--font-display)",
						fontSize: "var(--text-xl)",
					}}
				>
					Bookings remote
				</h1>
				<p
					style={{
						margin: "0 0 var(--space-5)",
						color: "var(--color-text-muted)",
					}}
				>
					This page runs the remote by itself. The shell loads the same
					component at runtime:{" "}
					<a href={shellUrl} style={{ color: "inherit" }}>
						open the full app
					</a>
					.
				</p>
				<App />
			</main>
		</StrictMode>,
	);
}
