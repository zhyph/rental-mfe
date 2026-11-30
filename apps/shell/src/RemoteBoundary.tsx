import { Button } from "@rental/ui";
import {
	Component,
	type ComponentType,
	type ErrorInfo,
	lazy,
	type ReactNode,
	Suspense,
	useState,
} from "react";
import styles from "./RemoteBoundary.module.css";

type Props = { name: string; children: ReactNode };
type State = { failed: boolean; name: string };

export class RemoteBoundary extends Component<Props, State> {
	state: State = { failed: false, name: this.props.name };

	static getDerivedStateFromError(): Partial<State> {
		return { failed: true };
	}

	// React reuses this instance when a route renders a different remote in the
	// same position, so a failure belongs to the remote it happened to.
	static getDerivedStateFromProps(
		props: Props,
		state: State,
	): Partial<State> | null {
		return props.name === state.name
			? null
			: { failed: false, name: props.name };
	}

	componentDidCatch(error: Error, info: ErrorInfo) {
		console.error(`${this.props.name} failed to load`, error, info);
	}

	retry = () => {
		// The alert replaced the children, so they mount fresh: a <Remote> inside
		// creates a new lazy() and requests the remote again.
		this.setState({ failed: false });
	};

	render() {
		if (this.state.failed) {
			return (
				<div role="alert" className={styles.unavailable}>
					<p className={styles.title}>{this.props.name} is unavailable</p>
					<p className={styles.detail}>
						This panel loads from a separately deployed app that did not
						respond. The rest of the page still works.
					</p>
					<Button onClick={this.retry}>Retry</Button>
				</div>
			);
		}
		return this.props.children;
	}
}

type Loader<P> = () => Promise<{ default: ComponentType<P> }>;

// React.lazy caches a rejected import forever, so a module-level lazy() never
// recovers. Creating it per mount lets RemoteBoundary's Retry request it again.
// The Suspense lives inside so this component commits (and keeps its lazy)
// while the remote loads; state of a component that suspends before its first
// commit is thrown away, which would create a new lazy() on every attempt.
// The lazy is keyed by name: when a route puts another remote in this
// position, React reuses the component, and the old lazy would keep rendering
// the previous remote.
export function Remote<P extends object>({
	name,
	load,
	props,
}: {
	name: string;
	load: Loader<P>;
	props: P;
}) {
	const [current, setCurrent] = useState(() => ({ name, Lazy: lazy(load) }));
	let LazyRemote = current.Lazy;
	if (current.name !== name) {
		const next = { name, Lazy: lazy(load) };
		setCurrent(next);
		LazyRemote = next.Lazy;
	}
	return (
		<Suspense fallback={<Skeleton name={name} />}>
			<LazyRemote {...props} />
		</Suspense>
	);
}

// Holds the panel's shape while the remote loads, so nothing jumps when it lands.
function Skeleton({ name }: { name: string }) {
	return (
		<div role="status" className={styles.skeleton}>
			<span className={styles.srOnly}>Loading {name}</span>
			<div aria-hidden="true" className={styles.lines}>
				<span className={styles.heading} />
				<span />
				<span />
				<span />
				<span />
			</div>
		</div>
	);
}
