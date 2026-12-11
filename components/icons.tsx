// DS icons (24 px grid, 2 px square stroke). Inline so the stroke follows currentColor on hover.
type P = { size?: number; className?: string };

const svg = (d: string[]) =>
  function Icon({ size = 24, className }: P) {
    return (
      <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="square" aria-hidden="true" className={className}>
        {d.map((p) => <path key={p} d={p} vectorEffect="non-scaling-stroke" />)}
      </svg>
    );
  };

export const ArrowRight = svg(["M4 12H20M13 19L20 12L13 5"]);
export const ArrowLeft = svg(["M20 12H4M11 19L4 12L11 5"]);
export const ArrowUpRight = svg(["M7 17L17 7M17 16V7H8"]);
export const Lock = svg(["M5 11H19V21H5V11Z", "M8 11V7C8 4.7909 9.7909 3 12 3C14.2091 3 16 4.7909 16 7V11"]);
