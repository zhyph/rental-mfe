import { type ReactNode, useEffect, useId, useRef } from "react";
import { Button } from "./Button";
import styles from "./Modal.module.css";

type Props = {
	open: boolean;
	title: string;
	onClose: () => void;
	children: ReactNode;
};

// A controlled wrapper over the native <dialog>. showModal() gives the top
// layer, an inert background and focus containment; close() returns focus to
// the element that opened it. The parent owns `open`, so every way out
// (Escape, the Close button, a platform back gesture) goes through onClose.
export function Modal({ open, title, onClose, children }: Props) {
	const ref = useRef<HTMLDialogElement>(null);
	const titleId = useId();

	useEffect(() => {
		const dialog = ref.current;
		if (!dialog) return;
		if (open && !dialog.open) dialog.showModal();
		if (!open && dialog.open) dialog.close();
	}, [open]);

	return (
		<dialog
			ref={ref}
			aria-labelledby={titleId}
			className={styles.dialog}
			onKeyDown={(event) => {
				if (event.key !== "Escape") return;
				// Keep the dialog open until the parent flips `open`.
				event.preventDefault();
				onClose();
			}}
			onClose={() => {
				// Closed by the browser itself (e.g. an Android back gesture).
				if (open) onClose();
			}}
		>
			<header className={styles.header}>
				<h2 id={titleId} className={styles.title}>
					{title}
				</h2>
				<Button onClick={onClose}>Close</Button>
			</header>
			<div className={styles.body}>{children}</div>
		</dialog>
	);
}
