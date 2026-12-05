import type { CSSProperties } from "react";
import { cx } from "../cx";
import s from "./Skeleton.module.css";

export interface SkeletonLineProps {
  width?: CSSProperties["width"];
  height?: CSSProperties["height"];
  tall?: boolean;
}

/** One placeholder line. Size it when the real content has a fixed size. */
export function SkeletonLine({ width = "100%", height, tall = false }: SkeletonLineProps) {
  return <span aria-hidden="true" className={cx(s.line, tall && s.tall)} style={{ width, height }} />;
}

export function SkeletonRows({ rows = 5, tall = false }: { rows?: number; tall?: boolean }) {
  return (
    <div aria-hidden="true" className={s.rows}>
      {Array.from({ length: rows }).map((_, index) => (
        <SkeletonLine key={index} tall={tall} width={`${100 - index * 7}%`} />
      ))}
    </div>
  );
}

export function SkeletonBlock({ height = 120 }: { height?: number }) {
  return <div aria-hidden="true" className={s.block} style={{ height }} />;
}
