import s from "./ColumnChart.module.css";

interface ColumnChartProps {
  values: number[];
  highlight?: number;
  width?: number;
  height?: number;
  label: string;
}

export function ColumnChart({ values, highlight = values.length - 1, width = 76, height = 30, label }: ColumnChartProps) {
  const max = Math.max(...values, 1);
  const min = Math.min(...values, 0);
  const range = max - min || 1;
  const slot = width / values.length;
  const barWidth = Math.max(3, slot - 3);

  return (
    <svg
      className={s.chart}
      width={width}
      height={height}
      viewBox={`0 0 ${width} ${height}`}
      role="img"
      aria-label={label}
    >
      {values.map((value, index) => {
        const h = Math.max(2, ((value - min) / range) * (height - 4));
        const x = index * slot + (slot - barWidth) / 2;
        const isToday = index === highlight;
        return (
          <rect
            key={index}
            x={x}
            y={height - 1 - h}
            width={barWidth}
            height={h}
            rx={0.5}
            fill={isToday ? "var(--pine-700)" : "var(--pine-100)"}
          >
            <title>{`${isToday ? "Today" : `Day ${index + 1}`}: ${value.toLocaleString("en-EG")}`}</title>
          </rect>
        );
      })}
      <line x1={0} y1={height - 0.5} x2={width} y2={height - 0.5} stroke="var(--line-2)" strokeWidth={1} />
    </svg>
  );
}
