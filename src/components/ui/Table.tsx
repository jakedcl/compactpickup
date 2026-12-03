import type { HTMLAttributes, ReactNode } from "react";
import { dsCn } from "./ds-cn";

export type SpecTableRow = {
  label: string;
  value: ReactNode;
};

/** Striped two-column spec table (truck detail specs in phase 3). */
export type TableProps = HTMLAttributes<HTMLTableElement> & {
  caption?: string;
  rows: SpecTableRow[];
  striped?: boolean;
};

export function Table({
  caption,
  rows,
  striped = true,
  className,
  ...rest
}: TableProps) {
  return (
    <table
      className={dsCn(
        "w-full border-collapse font-ds-sans text-ds-body text-ds-ink",
        className,
      )}
      {...rest}
    >
      {caption ? (
        <caption className="mb-2 text-left text-ds-chip font-medium text-ds-muted">
          {caption}
        </caption>
      ) : null}
      <tbody>
        {rows.map((row, index) => (
          <tr
            key={row.label}
            className={dsCn(
              "border-b border-ds-line",
              striped && index % 2 === 1 && "bg-ds-surface-soft",
            )}
          >
            <th
              scope="row"
              className="w-[40%] py-2.5 pl-3.5 pr-4 text-left font-ds-mono text-ds-meta font-medium text-ds-muted md:pl-4"
            >
              {row.label}
            </th>
            <td className="py-2.5 pr-3.5 text-ds-body md:pr-4">{row.value}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}