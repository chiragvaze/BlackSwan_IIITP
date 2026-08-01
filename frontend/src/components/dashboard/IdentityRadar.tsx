"use client";

import {
  Radar,
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  ResponsiveContainer,
} from "recharts";
import type { IdentityRadarPoint } from "@/types";
import { cn } from "@/utils/cn";

interface IdentityRadarProps {
  data: IdentityRadarPoint[] | Record<string, number> | Record<string, unknown>;
  className?: string;
  height?: number;
}

function normalizeRadar(
  data: IdentityRadarProps["data"]
): IdentityRadarPoint[] {
  if (Array.isArray(data)) {
    return data.map((d) => ({
      subject: d.subject,
      value: Number(d.value) || 0,
      fullMark: d.fullMark ?? 100,
    }));
  }

  const entries = Object.entries(data ?? {}).filter(
    ([, v]) => typeof v === "number"
  ) as [string, number][];

  if (entries.length === 0) {
    return [
      { subject: "Skills", value: 40, fullMark: 100 },
      { subject: "Focus", value: 55, fullMark: 100 },
      { subject: "Discipline", value: 45, fullMark: 100 },
      { subject: "Energy", value: 60, fullMark: 100 },
      { subject: "Consistency", value: 50, fullMark: 100 },
      { subject: "Identity", value: 48, fullMark: 100 },
    ];
  }

  return entries.map(([subject, value]) => ({
    subject: subject.replace(/_/g, " ").replace(/\b\w/g, (c) => c.toUpperCase()),
    value,
    fullMark: 100,
  }));
}

export function IdentityRadar({ data, className, height = 260 }: IdentityRadarProps) {
  const chartData = normalizeRadar(data);

  return (
    <div className={cn("w-full", className)} style={{ height }}>
      <ResponsiveContainer width="100%" height="100%">
        <RadarChart cx="50%" cy="50%" outerRadius="70%" data={chartData}>
          <PolarGrid stroke="var(--border)" />
          <PolarAngleAxis
            dataKey="subject"
            tick={{ fill: "var(--muted)", fontSize: 11 }}
          />
          <PolarRadiusAxis
            angle={30}
            domain={[0, 100]}
            tick={{ fill: "var(--muted)", fontSize: 10 }}
            axisLine={false}
          />
          <Radar
            name="Identity"
            dataKey="value"
            stroke="var(--accent)"
            fill="var(--accent)"
            fillOpacity={0.28}
            strokeWidth={2}
          />
        </RadarChart>
      </ResponsiveContainer>
    </div>
  );
}
