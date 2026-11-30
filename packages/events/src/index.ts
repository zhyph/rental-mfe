// The contract between apps. Changing a payload here is a breaking change
// for every app that emits or listens to that event.
export type EventMap = {
	"item:selected": { id: string; name: string };
};

export function emit<K extends keyof EventMap>(
	type: K,
	detail: EventMap[K],
): void {
	window.dispatchEvent(new CustomEvent(type, { detail }));
}

// Returns an unsubscribe function; call it on unmount to avoid duplicate listeners.
export function on<K extends keyof EventMap>(
	type: K,
	handler: (detail: EventMap[K]) => void,
): () => void {
	const listener = (event: Event) =>
		handler((event as CustomEvent<EventMap[K]>).detail);
	window.addEventListener(type, listener);
	return () => window.removeEventListener(type, listener);
}
