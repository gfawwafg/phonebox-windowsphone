interface SparklineBarProps {
  values: number[];
  max?: number;
  color?: string;
  height?: number;
}

export function SparklineBar({
  values,
  max = 100,
  color = 'var(--wp-accent)',
  height = 44,
}: SparklineBarProps) {
  if (values.length === 0) return null;

  const width = 240;
  const safeMax = Math.max(1, max);
  const stepX = values.length > 1 ? width / (values.length - 1) : width;

  const points = values
    .map((v, i) => {
      const x = (i * stepX).toFixed(1);
      const ratio = Math.max(0, Math.min(1, v / safeMax));
      const y = (height - ratio * (height - 4) - 2).toFixed(1);
      return `${x},${y}`;
    })
    .join(' ');

  const areaPoints = `0,${height} ${points} ${width},${height}`;

  return (
    <svg
      viewBox={`0 0 ${width} ${height}`}
      preserveAspectRatio="none"
      className="w-full overflow-visible"
      style={{ height }}
      aria-hidden="true"
    >
      <polygon points={areaPoints} fill={color} fillOpacity={0.14} />
      <polyline
        fill="none"
        stroke={color}
        strokeWidth="2"
        strokeLinejoin="miter"
        points={points}
      />
    </svg>
  );
}
