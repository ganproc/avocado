import { useTranslation } from "react-i18next";
import type { Stop } from "../domain/types";
import { hourFraction } from "../domain/format";
import { cx } from "../ui/cx";
import s from "./HourStrip.module.css";

interface HourStripProps {
  stops: Stop[];
  startHour: number;
  endHour: number;
  now: number;
  compact?: boolean;
  label: string;
  className?: string;
}

const statusKey: Record<Stop["status"], string> = {
  done: "hourStrip.visited",
  planned: "hourStrip.planned",
  missed: "hourStrip.missed",
};

const tickClass: Record<Stop["status"], string> = {
  done: s.done,
  planned: s.planned,
  missed: s.missed,
};

/** The working day from depot open to close, with each stop placed on it. */
export function HourStrip({ stops, startHour, endHour, now, compact = false, label, className }: HourStripProps) {
  const { t } = useTranslation();
  const span = endHour - startHour;
  const position = (hour: number) => ((hour - startHour) / span) * 100;
  const nowLeft = position(now);

  return (
    <div className={cx(s.strip, compact && s.compact, className)} role="img" aria-label={label}>
      <div className={s.baseline} />
      {stops.map((stop) => {
        const left = Math.max(0, Math.min(100, position(hourFraction(stop.at))));
        const width = Math.max(0.6, Math.min(100 - left, (stop.minutes / 60 / span) * 100));
        return (
          <div
            key={stop.id}
            className={cx(s.tick, tickClass[stop.status])}
            style={{ left: `${left}%`, width: `${width}%` }}
            title={t("hourStrip.stop", { time: stop.at.slice(11, 16), outlet: stop.outlet, status: t(statusKey[stop.status]) })}
          />
        );
      })}
      {nowLeft > 0 && nowLeft < 100 ? (
        <div className={s.now} style={{ left: `${nowLeft}%` }} title={t("hourStrip.now", { time: formatNow(now) })} />
      ) : null}
    </div>
  );
}

function formatNow(now: number): string {
  const hour = Math.floor(now);
  const minute = Math.round((now - hour) * 60);
  return `${String(hour).padStart(2, "0")}:${String(minute).padStart(2, "0")}`;
}
