export function SkeletonRows({ rows = 5, tall = false }: { rows?: number; tall?: boolean }) {
  return (
    <div aria-hidden="true" style={{ padding: "12px 16px", display: "grid", gap: 10 }}>
      {Array.from({ length: rows }).map((_, index) => (
        <span key={index} className={tall ? "sk sk--lg" : "sk"} style={{ width: `${100 - index * 7}%` }} />
      ))}
    </div>
  );
}

export function SkeletonBlock({ height = 120 }: { height?: number }) {
  return <div aria-hidden="true" className="sk" style={{ height, borderRadius: 2, margin: 16 }} />;
}
