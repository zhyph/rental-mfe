import { type ReactNode, useId } from "react";
import styles from "./Card.module.css";

type Props = {
	title: string;
	/** Right-aligned header content, such as a count. */
	meta?: ReactNode;
	children: ReactNode;
};

export function Card({ title, meta, children }: Props) {
	const titleId = useId();
	return (
		<section aria-labelledby={titleId} className={styles.card}>
			<header className={styles.header}>
				<h2 id={titleId} className={styles.title}>
					{title}
				</h2>
				{meta && <div className={styles.meta}>{meta}</div>}
			</header>
			<div className={styles.body}>{children}</div>
		</section>
	);
}
