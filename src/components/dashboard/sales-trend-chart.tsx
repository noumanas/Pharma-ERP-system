import { format } from "date-fns";
import { formatCurrency } from "@/lib/utils/money";

export type TrendPoint = { date: string; total: number };

const WIDTH = 560;
const HEIGHT = 160;
const PADDING_X = 4;
const PADDING_TOP = 12;
const BASELINE_Y = HEIGHT - 20;
const BAR_RADIUS = 4;

function roundedTopBarPath(x: number, width: number, top: number, bottom: number) {
  const r = Math.min(BAR_RADIUS, width / 2, Math.max(bottom - top, 0));
  if (r <= 0) return `M${x},${bottom} L${x + width},${bottom} Z`;
  return [
    `M${x},${bottom}`,
    `L${x},${top + r}`,
    `Q${x},${top} ${x + r},${top}`,
    `L${x + width - r},${top}`,
    `Q${x + width},${top} ${x + width},${top + r}`,
    `L${x + width},${bottom}`,
    "Z",
  ].join(" ");
}

export function SalesTrendChart({ points }: { points: TrendPoint[] }) {
  const maxValue = Math.max(...points.map((p) => p.total), 1);
  const plotWidth = WIDTH - PADDING_X * 2;
  const bandWidth = plotWidth / points.length;
  const barWidth = Math.min(24, bandWidth * 0.6);
  const peakIndex = points.reduce((best, p, i) => (p.total > points[best].total ? i : best), 0);

  return (
    <div>
      <svg
        viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
        className="w-full"
        role="img"
        aria-label="Sales total for each of the last 14 days"
      >
        <line
          x1={PADDING_X}
          y1={BASELINE_Y}
          x2={WIDTH - PADDING_X}
          y2={BASELINE_Y}
          className="stroke-border"
          strokeWidth={1}
        />
        {points.map((p, i) => {
          const barHeight = maxValue > 0 ? (p.total / maxValue) * (BASELINE_Y - PADDING_TOP) : 0;
          const cx = PADDING_X + bandWidth * i + bandWidth / 2;
          const x = cx - barWidth / 2;
          const top = BASELINE_Y - barHeight;
          const showLabel = i === peakIndex && p.total > 0;
          return (
            <g key={p.date}>
              <path d={roundedTopBarPath(x, barWidth, top, BASELINE_Y)} className="fill-primary/80">
                <desc>
                  {format(new Date(p.date), "dd MMM")}: {formatCurrency(p.total)}
                </desc>
              </path>
              {showLabel && (
                <text
                  x={cx}
                  y={top - 6}
                  textAnchor="middle"
                  className="fill-muted-foreground text-[9px]"
                >
                  {formatCurrency(p.total)}
                </text>
              )}
              {(i === 0 || i === points.length - 1 || i % 3 === 0) && (
                <text
                  x={cx}
                  y={HEIGHT - 4}
                  textAnchor="middle"
                  className="fill-muted-foreground text-[9px]"
                >
                  {format(new Date(p.date), "d MMM")}
                </text>
              )}
            </g>
          );
        })}
      </svg>
    </div>
  );
}
