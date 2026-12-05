import type { ReactNode } from "react";
import { Button } from "../Button/Button";
import { cx } from "../cx";
import { IconChevron } from "../Icons";
import { TBody, TD, TH, THead, TR, Table } from "../Table/Table";
import s from "./DataTable.module.css";

export type SortDirection = "asc" | "desc";

export interface DataColumn<T> {
  /** Stable id, also what `sort` names. */
  key: string;
  header: string;
  align?: "start" | "end";
  /** Tabular figures, for numbers and codes. */
  mono?: boolean;
  sortable?: boolean;
  className?: string;
  cell: (row: T) => ReactNode;
}

export interface DataSort {
  key: string;
  dir: SortDirection;
}

export interface DataPage {
  /** Zero-based. */
  index: number;
  size: number;
  total: number;
}

export interface DataTableLabels {
  /** "1–25 of 312" */
  range: (from: number, to: number, total: number) => string;
  /** "Page 2 of 13" */
  page: (page: number, pages: number) => string;
  previous: string;
  next: string;
}

export interface DataTableProps<T> {
  columns: ReadonlyArray<DataColumn<T>>;
  rows: readonly T[];
  rowKey: (row: T) => string;
  sort?: DataSort;
  onSortChange?: (key: string) => void;
  page?: DataPage;
  onPageChange?: (index: number) => void;
  labels?: DataTableLabels;
  /** Filters and search, above the table. */
  toolbar?: ReactNode;
  /** Shown instead of the table when there is nothing to list. */
  empty?: ReactNode;
  className?: string;
}

/** Sorts a copy by one column, with numbers compared as numbers. */
export function sortBy<T>(rows: readonly T[], value: (row: T) => string | number, dir: SortDirection): T[] {
  const sign = dir === "asc" ? 1 : -1;
  return [...rows].sort((a, b) => {
    const left = value(a);
    const right = value(b);
    if (typeof left === "number" && typeof right === "number") return (left - right) * sign;
    return String(left).localeCompare(String(right)) * sign;
  });
}

/** One page of rows. */
export function pageOf<T>(rows: readonly T[], index: number, size: number): T[] {
  return rows.slice(index * size, index * size + size);
}

/**
 * A table with a toolbar, sortable headers and paging.
 *
 * The markup is ours; the sort buttons and the pager are UI SDK buttons, so
 * they carry the press behaviour and an agent can work them like any other
 * control. Sorting and paging are controlled: the screen owns the state, so a
 * filter change and a page change stay in one place.
 */
export function DataTable<T>({
  columns,
  rows,
  rowKey,
  sort,
  onSortChange,
  page,
  onPageChange,
  labels,
  toolbar,
  empty,
  className,
}: DataTableProps<T>) {
  const pages = page ? Math.max(1, Math.ceil(page.total / page.size)) : 1;
  const from = page ? (page.total === 0 ? 0 : page.index * page.size + 1) : 0;
  const to = page ? Math.min(page.total, (page.index + 1) * page.size) : 0;
  const showEmpty = rows.length === 0 && empty;

  return (
    <div className={cx(s.root, className)}>
      {toolbar ? <div className={s.toolbar}>{toolbar}</div> : null}

      {showEmpty ? (
        <div className={s.empty}>{empty}</div>
      ) : (
        <Table className={s.table}>
          <THead>
            <TR>
              {columns.map((column) => {
                const active = sort?.key === column.key;
                const ariaSort = active ? (sort?.dir === "asc" ? "ascending" : "descending") : undefined;
                return (
                  <TH
                    key={column.key}
                    align={column.align}
                    aria-sort={ariaSort}
                    className={cx(column.className, column.sortable && s.sortable)}
                  >
                    {column.sortable && onSortChange ? (
                      <Button
                        variant="bare"
                        size="sm"
                        className={cx(s.sortButton, active && s.sortActive)}
                        iconRight={
                          <span className={cx(s.arrow, active && s.arrowActive)} aria-hidden="true">
                            <IconChevron />
                          </span>
                        }
                        onClick={() => onSortChange(column.key)}
                      >
                        {column.header}
                      </Button>
                    ) : (
                      column.header
                    )}
                  </TH>
                );
              })}
            </TR>
          </THead>
          <TBody>
            {rows.map((row) => (
              <TR key={rowKey(row)}>
                {columns.map((column) => (
                  <TD key={column.key} align={column.align} mono={column.mono} className={column.className}>
                    {column.cell(row)}
                  </TD>
                ))}
              </TR>
            ))}
          </TBody>
        </Table>
      )}

      {page && page.total > 0 && labels && onPageChange ? (
        <div className={s.footer}>
          <span className={s.range}>{labels.range(from, to, page.total)}</span>
          <div className={s.pager}>
            <Button
              variant="secondary"
              size="sm"
              disabled={page.index === 0}
              onClick={() => onPageChange(page.index - 1)}
            >
              {labels.previous}
            </Button>
            <span className={s.pageNote}>{labels.page(page.index + 1, pages)}</span>
            <Button
              variant="secondary"
              size="sm"
              disabled={page.index >= pages - 1}
              onClick={() => onPageChange(page.index + 1)}
            >
              {labels.next}
            </Button>
          </div>
        </div>
      ) : null}
    </div>
  );
}
