import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { cn } from "@/lib/utils";
import { type ReactNode, useMemo } from "react";

export interface DataTableColumn<T> {
  /** Column header label. */
  header: string;
  /** Render a cell's content for the given row. */
  cell: (row: T, index: number) => ReactNode;
  /** Optional className applied to the <td>. */
  cellClassName?: string;
  /** Optional className applied to the <th>. */
  headClassName?: string;
  /** Right-align numeric columns (defaults to false). */
  numeric?: boolean;
  /** Sticky column width hint, e.g. "w-32". */
  width?: string;
}

interface DataTableProps<T> {
  columns: DataTableColumn<T>[];
  rows: T[];
  /** Stable row key extractor. Falls back to the row index when omitted. */
  getRowKey?: (row: T, index: number) => string;
  /** Click handler for a row (renders rows as clickable). */
  onRowClick?: (row: T, index: number) => void;
  /** data-ocid for the table wrapper. */
  dataOcid?: string;
  /** Optional className for the wrapping scroll container. */
  className?: string;
  /** Optional caption for screen readers. */
  caption?: string;
  /** Sticky header offset (top) in pixels when the table scrolls. */
  stickyHeader?: boolean;
}

/**
 * Dense data table wrapper with row-stripe, row-hover, table-grid, sticky
 * header, and right-aligned tabular numerics. Generic over the row type T.
 * Use DataTableColumn.numeric to right-align numeric columns; their cells
 * automatically get the text-tabular utility for tabular-nums alignment.
 */
export function DataTable<T>({
  columns,
  rows,
  getRowKey,
  onRowClick,
  dataOcid = "admin.data_table",
  className,
  caption,
  stickyHeader = true,
}: DataTableProps<T>) {
  const rowKeys = useMemo(
    () =>
      rows.map((row, index) =>
        getRowKey ? getRowKey(row, index) : String(index),
      ),
    [rows, getRowKey],
  );

  return (
    <div
      className={cn(
        "overflow-x-auto rounded-lg border border-border table-grid",
        className,
      )}
      data-ocid={dataOcid}
    >
      <Table>
        {caption && <caption className="sr-only">{caption}</caption>}
        <TableHeader>
          <TableRow
            className={cn(
              "bg-secondary/60",
              stickyHeader && "sticky top-0 z-10",
            )}
          >
            {columns.map((col) => (
              <TableHead
                key={col.header}
                className={cn(
                  "text-xs font-semibold uppercase tracking-wide text-muted-foreground",
                  col.numeric ? "text-right" : "text-left",
                  col.width,
                  col.headClassName,
                )}
              >
                {col.header}
              </TableHead>
            ))}
          </TableRow>
        </TableHeader>
        <TableBody>
          {rows.map((row, index) => (
            <TableRow
              key={rowKeys[index]}
              onClick={onRowClick ? () => onRowClick(row, index) : undefined}
              className={cn(
                "row-stripe row-hover transition-smooth",
                onRowClick && "cursor-pointer",
              )}
              data-ocid={`${dataOcid}.row.${index + 1}`}
            >
              {columns.map((col) => (
                <TableCell
                  key={col.header}
                  className={cn(
                    col.numeric && "text-right text-tabular",
                    col.cellClassName,
                  )}
                >
                  {col.cell(row, index)}
                </TableCell>
              ))}
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}
