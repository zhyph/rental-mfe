import {
	Component,
	type ComponentType,
	type ErrorInfo,
	lazy,
	type ReactNode,
	Suspense,
	useState,
} from "react";

type Props = { name: string; children: ReactNode };
type State = { failed: boolean };

export class RemoteBoundary extends Component<Props, State> {
	state: State = { failed: false };

	static getDerivedStateFromError(): Partial<State> {
		return { failed: true };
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
				<div role="alert">
					<p>{this.props.name} is unavailable</p>
					<button type="button" onClick={this.retry}>
						Retry
					</button>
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
export function Remote<P extends object>({
	load,
	props,
}: {
	load: Loader<P>;
	props: P;
}) {
	const [LazyRemote] = useState(() => lazy(load));
	return (
		<Suspense fallback={<p>Loading...</p>}>
			<LazyRemote {...props} />
		</Suspense>
	);
}
