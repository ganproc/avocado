import { createContext, useContext, useEffect, useMemo, useRef, useState } from "react";
import { getJson } from "../api/client";
import type { DayRef } from "../domain/types";

const FALLBACK_TODAY = "2026-12-05";

export interface SelectedDay {
  /** The day every screen reads. */
  date: string;
  setDate: (date: string) => void;
  /** The days the sheet has, oldest first. */
  days: DayRef[];
  today: string;
  isToday: boolean;
}

const DayContext = createContext<SelectedDay>({
  date: FALLBACK_TODAY,
  setDate: () => {},
  days: [],
  today: FALLBACK_TODAY,
  isToday: true,
});

/**
 * One day at a time: the header picks it, every query asks for it, and the
 * screens never disagree about which day they are showing.
 */
export function DayProvider({ children }: { children: React.ReactNode }) {
  const [days, setDays] = useState<DayRef[]>([]);
  const [today, setToday] = useState(FALLBACK_TODAY);
  const [date, setDate] = useState(FALLBACK_TODAY);
  const chosen = useRef(false);

  useEffect(() => {
    let live = true;
    void getJson<{ days: DayRef[]; today: string }>("/api/days")
      .then((sheet) => {
        if (!live) return;
        setDays(sheet.days);
        setToday(sheet.today);
        if (!chosen.current) setDate(sheet.today);
      })
      .catch(() => {
        // The sheet is a day list; without it the app stays on today.
      });
    return () => {
      live = false;
    };
  }, []);

  const value = useMemo<SelectedDay>(
    () => ({
      date,
      setDate: (next: string) => {
        chosen.current = true;
        setDate(next);
      },
      days,
      today,
      isToday: date === today,
    }),
    [date, days, today],
  );

  return <DayContext.Provider value={value}>{children}</DayContext.Provider>;
}

export function useSelectedDay(): SelectedDay {
  return useContext(DayContext);
}
