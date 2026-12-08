"use client";

import { Bar, BarChart, ResponsiveContainer, XAxis, YAxis } from "recharts";

export default function AccuracyChart({ values }: { values: { label: string; score: number }[] }) {
  return (
    <ResponsiveContainer width="100%" height="100%" minWidth={0}>
      <BarChart data={values} layout="vertical" margin={{ top: 15, right: 18, bottom: 12, left: 8 }} accessibilityLayer={false}>
        <XAxis dataKey="score" type="number" domain={[0, 100]} ticks={[0, 25, 50, 75, 100]} tickFormatter={(value) => value + "%"} tick={{ fill: "#a7b8ad", fontSize: 11 }} tickLine={false} />
        <YAxis dataKey="label" type="category" width={89} tick={{ fill: "#a7b8ad", fontSize: 11 }} axisLine={false} tickLine={false} />
        <Bar dataKey="score" fill="#b4ff63" barSize={22} radius={[0, 3, 3, 0]} isAnimationActive={false} />
      </BarChart>
    </ResponsiveContainer>
  );
}
