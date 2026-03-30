"use client";

import {
  PieChart,
  Pie,
  Cell,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from "recharts";

interface ClientData {
  name: string;
  value: number;
}

interface Props {
  data: ClientData[];
}

const COLORS = ["#18181b", "#52525b", "#a1a1aa", "#d4d4d8", "#e4e4e7"];

function CustomTooltip({ active, payload }: any) {
  if (active && payload && payload.length) {
    return (
      <div className="bg-white border border-zinc-200 rounded-lg shadow-sm px-3 py-2">
        <p className="text-xs text-zinc-500 mb-1">{payload[0].name}</p>
        <p className="text-sm font-semibold text-zinc-900">
          {new Intl.NumberFormat("es-ES", {
            style: "currency",
            currency: "EUR",
          }).format(payload[0].value)}
        </p>
      </div>
    );
  }
  return null;
}

function CustomLegend({ payload }: any) {
  return (
    <ul className="flex flex-col gap-1.5 mt-2">
      {payload.map((entry: any, index: number) => (
        <li key={index} className="flex items-center gap-2 text-xs text-zinc-600">
          <span
            className="w-2.5 h-2.5 rounded-full shrink-0"
            style={{ backgroundColor: entry.color }}
          />
          <span className="truncate">{entry.value}</span>
        </li>
      ))}
    </ul>
  );
}

export default function ClientRevenueChart({ data }: Props) {
  if (data.length === 0) {
    return (
      <div className="flex items-center justify-center h-55 text-zinc-400 text-sm">
        Sin datos todavía
      </div>
    );
  }

  return (
    <ResponsiveContainer width="100%" height={220}>
      <PieChart>
        <Pie
          data={data}
          cx="50%"
          cy="45%"
          innerRadius={55}
          outerRadius={80}
          paddingAngle={3}
          dataKey="value"
        >
          {data.map((_, index) => (
            <Cell key={index} fill={COLORS[index % COLORS.length]} />
          ))}
        </Pie>
        <Tooltip content={<CustomTooltip />} />
        <Legend content={<CustomLegend />} />
      </PieChart>
    </ResponsiveContainer>
  );
}