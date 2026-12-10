'use client';

import {
  Area,
  CartesianGrid,
  ComposedChart,
  Line,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';

export function VerificationVolumeChart({
  volume,
}: {
  volume: Array<{ date: string; total: number; verified: number }>;
}) {
  return (
    <div className="h-60 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <ComposedChart data={volume} margin={{ top: 8, right: 12, bottom: 0, left: 0 }}>
          <defs>
            <linearGradient id="volumeFill" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#16a34a" stopOpacity={0.22} />
              <stop offset="100%" stopColor="#16a34a" stopOpacity={0.02} />
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" stroke="#e3ebe5" vertical={false} />
          <XAxis
            dataKey="date"
            tickFormatter={(value: string) => value.slice(5)}
            tick={{ fontSize: 11, fill: '#667a6d' }}
            tickLine={false}
            axisLine={false}
          />
          <YAxis
            width={36}
            tick={{ fontSize: 11, fill: '#667a6d' }}
            tickLine={false}
            axisLine={false}
            allowDecimals={false}
          />
          <Tooltip
            contentStyle={{
              borderRadius: 10,
              borderColor: '#e3ebe5',
              fontSize: 12,
              boxShadow: '0 4px 12px rgba(4, 23, 13, 0.10)',
            }}
          />
          <Area
            type="monotone"
            dataKey="total"
            name="Submitted"
            stroke="#16a34a"
            strokeWidth={2}
            fill="url(#volumeFill)"
          />
          <Line
            type="monotone"
            dataKey="verified"
            name="Verified"
            stroke="#0284c7"
            strokeWidth={2}
            strokeDasharray="4 3"
            dot={false}
            activeDot={{ r: 3 }}
          />
        </ComposedChart>
      </ResponsiveContainer>
    </div>
  );
}
