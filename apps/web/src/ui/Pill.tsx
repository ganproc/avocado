import type { ReactNode } from "react";

type Tone = "ok" | "active" | "watch" | "crit" | "muted" | "info";

export function Pill({ tone, dot = false, children }: { tone: Tone; dot?: boolean; children: ReactNode }) {
  return (
    <span className={`pill pill--${tone}`}>
      {dot ? <span className="pill__dot" aria-hidden="true" /> : null}
      {children}
    </span>
  );
}

export function routeTone(state: "on-route" | "loading" | "closed" | "delayed"): Tone {
  switch (state) {
    case "on-route":
      return "active";
    case "loading":
      return "watch";
    case "delayed":
      return "crit";
    case "closed":
      return "muted";
  }
}

export function routeLabel(state: "on-route" | "loading" | "closed" | "delayed"): string {
  switch (state) {
    case "on-route":
      return "On route";
    case "loading":
      return "Loading";
    case "delayed":
      return "Delayed";
    case "closed":
      return "Closed";
  }
}
