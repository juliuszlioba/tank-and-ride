"use client";

import { CartesianGrid, Line, LineChart, ReferenceLine, XAxis, YAxis } from "recharts";
import { ChartContainer, ChartTooltip, type ChartConfig } from "@/components/ui/chart";
import { useMediaQuery } from "@/hooks/use-media-query";
import { formatKm } from "@/lib/records";

export type ChartPoint = {
  km: number;
  consumption: number;
  litres: number;
  date: string;
};

const MOBILE_POINTS = 20;

const chartConfig = {
  consumption: { label: "L/100 km", color: "var(--foreground)" },
} satisfies ChartConfig;

export function ConsumptionChart({ data, average }: { data: ChartPoint[]; average: number }) {
  const isDesktop = useMediaQuery("(min-width: 768px)");
  const points = isDesktop ? data : data.slice(-MOBILE_POINTS);

  return (
    <ChartContainer config={chartConfig} className="aspect-auto h-64 w-full">
      <LineChart data={points} margin={{ top: 8, right: 8, bottom: 0, left: 0 }}>
        <CartesianGrid vertical={false} strokeOpacity={0.4} />
        <XAxis
          dataKey="km"
          type="number"
          domain={["dataMin", "dataMax"]}
          tickFormatter={(km: number) => formatKm(km)}
          tickLine={false}
          axisLine={false}
          tickMargin={8}
          minTickGap={32}
        />
        <YAxis
          width={32}
          tickLine={false}
          axisLine={false}
          domain={["auto", "auto"]}
          tickFormatter={(v: number) => v.toFixed(1)}
        />
        <ReferenceLine
          y={average}
          stroke="var(--muted-foreground)"
          strokeDasharray="4 4"
          strokeOpacity={0.7}
        />
        <ChartTooltip cursor={false} content={<PointTooltip />} />
        <Line
          dataKey="consumption"
          type="monotone"
          stroke="var(--color-consumption)"
          strokeWidth={1.5}
          dot={false}
          isAnimationActive={false}
        />
      </LineChart>
    </ChartContainer>
  );
}

function PointTooltip({
  active,
  payload,
}: {
  active?: boolean;
  payload?: { payload: ChartPoint }[];
}) {
  if (!active || !payload?.length) return null;
  const p = payload[0].payload;
  return (
    <div className="rounded-lg border bg-background px-2.5 py-1.5 text-xs shadow-sm">
      <div className="font-medium">{p.consumption.toFixed(1)} L/100 km</div>
      <div className="text-muted-foreground">
        {formatKm(p.km)} km · {p.litres} L
      </div>
      <div className="text-muted-foreground">
        {new Date(p.date).toLocaleDateString("en-GB")}
      </div>
    </div>
  );
}
