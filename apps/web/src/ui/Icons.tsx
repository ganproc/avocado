interface IconProps {
  size?: number;
}

function base(size: number) {
  return {
    width: size,
    height: size,
    viewBox: "0 0 16 16",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 1.4,
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
    "aria-hidden": true,
  };
}

export function IconBoard({ size = 16 }: IconProps) {
  return (
    <svg {...base(size)}>
      <rect x="2" y="2.5" width="5" height="4.5" rx="0.6" />
      <rect x="9" y="2.5" width="5" height="7" rx="0.6" />
      <rect x="2" y="9" width="5" height="4.5" rx="0.6" />
      <rect x="9" y="11.5" width="5" height="2" rx="0.6" />
    </svg>
  );
}

export function IconOrders({ size = 16 }: IconProps) {
  return (
    <svg {...base(size)}>
      <path d="M3.5 2.5h9v11l-2-1.4-2.5 1.4-2.5-1.4-2 1.4z" />
      <path d="M6 5.5h4M6 8h4" />
    </svg>
  );
}

export function IconOutlets({ size = 16 }: IconProps) {
  return (
    <svg {...base(size)}>
      <path d="M2.5 6.5v7h11v-7" />
      <path d="M2 6.5l1.5-4h9L14 6.5z" />
      <path d="M6.5 13.5v-4h3v4" />
    </svg>
  );
}

export function IconRoutes({ size = 16 }: IconProps) {
  return (
    <svg {...base(size)}>
      <circle cx="4" cy="4" r="1.6" />
      <circle cx="12" cy="12" r="1.6" />
      <path d="M4 5.6v3.2a2.4 2.4 0 0 0 2.4 2.4h3.2" />
    </svg>
  );
}

export function IconStock({ size = 16 }: IconProps) {
  return (
    <svg {...base(size)}>
      <path d="M2.5 5.5l5.5-3 5.5 3v5l-5.5 3-5.5-3z" />
      <path d="M2.5 5.5L8 8.5l5.5-3M8 8.5v5" />
    </svg>
  );
}

export function IconCash({ size = 16 }: IconProps) {
  return (
    <svg {...base(size)}>
      <rect x="2" y="4" width="12" height="8" rx="1" />
      <circle cx="8" cy="8" r="2.2" />
      <path d="M4.5 8h.01M11.5 8h.01" />
    </svg>
  );
}

export function IconSearch({ size = 14 }: IconProps) {
  return (
    <svg {...base(size)}>
      <circle cx="7" cy="7" r="4.2" />
      <path d="M10.2 10.2L13.5 13.5" />
    </svg>
  );
}

export function IconChevron({ size = 12 }: IconProps) {
  return (
    <svg {...base(size)}>
      <path d="M4 6.5l4 4 4-4" />
    </svg>
  );
}

export function IconUsers({ size = 16 }: IconProps) {
  return (
    <svg {...base(size)}>
      <circle cx="6" cy="5.5" r="2.4" />
      <path d="M1.8 13c0-2.3 1.9-4 4.2-4s4.2 1.7 4.2 4" />
      <path d="M10.6 3.4a2.2 2.2 0 0 1 0 4.2" />
      <path d="M12 9.3c1.3.5 2.2 1.7 2.2 3.7" />
    </svg>
  );
}

export function IconKey({ size = 16 }: IconProps) {
  return (
    <svg {...base(size)}>
      <circle cx="5.2" cy="10.8" r="2.7" />
      <path d="M7.2 8.8 13.5 2.5" />
      <path d="M11 5l1.8 1.8" />
    </svg>
  );
}
