import { type Metric, onCLS, onINP, onLCP } from "web-vitals";

// Console only; in production this would send to an analytics endpoint.
// reportAllChanges logs each new value as it happens, so a reviewer with the
// console open sees LCP on load and INP after the first click, instead of
// waiting for the tab to be hidden.
const log = ({ name, value, rating }: Metric) =>
	console.info(
		`[web-vitals] ${name} ${name === "CLS" ? value.toFixed(3) : `${Math.round(value)} ms`} (${rating})`,
	);

export function reportWebVitals() {
	const opts = { reportAllChanges: true };
	onLCP(log, opts);
	onINP(log, opts);
	onCLS(log, opts);
}
