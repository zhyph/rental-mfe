import type { ReactNode } from "react";
import styles from "./Table.module.css";

type Row = { id: string; [key: string]: ReactNode };

type Column<T extends Row> = {
	key: keyof T & string;
	header: string;
	/** Right-aligns the column and uses tabular figures. */
	numeric?: boolean;
};

type Props<T extends Row> = {
	caption: string;
	/** Keeps the caption for screen readers when a visible heading already names the table. */
	hideCaption?: boolean;
	columns: Column<T>[];
	rows: T[];
	/** Shown in place of the body when rows is empty. */
	empty?: ReactNode;
};

// The first column is the row header, so a screen reader announces
// "Projector, Electronics" instead of a bare cell value.
export function Table<T extends Row>({
	caption,
	hideCaption = false,
	columns,
	rows,
	empty = "Nothing to show.",
}: Props<T>) {
	const align = (column: Column<T>) =>
		column.numeric ? styles.numeric : undefined;
	return (
		<div className={styles.scroller}>
			<table className={styles.table}>
				<caption className={hideCaption ? styles.hidden : styles.caption}>
					{caption}
				</caption>
				<thead>
					<tr>
						{columns.map((column) => (
							<th key={column.key} scope="col" className={align(column)}>
								{column.header}
							</th>
						))}
					</tr>
				</thead>
				<tbody>
					{rows.length === 0 ? (
						<tr>
							<td colSpan={columns.length} className={styles.empty}>
								{empty}
							</td>
						</tr>
					) : (
						rows.map((row) => (
							<tr key={row.id}>
								{columns.map((column, index) =>
									index === 0 ? (
										<th key={column.key} scope="row" className={align(column)}>
											{row[column.key]}
										</th>
									) : (
										<td key={column.key} className={align(column)}>
											{row[column.key]}
										</td>
									),
								)}
							</tr>
						))
					)}
				</tbody>
			</table>
		</div>
	);
}
