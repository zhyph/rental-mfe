import { type ComponentProps, useId } from "react";
import styles from "./Input.module.css";

// ComponentProps includes ref, which React 19 passes as a normal prop.
type Props = ComponentProps<"input"> & {
	label: string;
	/** Short help shown under the field and announced with it. */
	hint?: string;
};

export function Input({ label, hint, id, className, ...rest }: Props) {
	const generatedId = useId();
	const inputId = id ?? generatedId;
	const hintId = hint ? `${inputId}-hint` : undefined;
	return (
		<div className={[styles.field, className].filter(Boolean).join(" ")}>
			<label htmlFor={inputId} className={styles.label}>
				{label}
			</label>
			<input
				id={inputId}
				aria-describedby={hintId}
				className={styles.input}
				{...rest}
			/>
			{hint && (
				<p id={hintId} className={styles.hint}>
					{hint}
				</p>
			)}
		</div>
	);
}
