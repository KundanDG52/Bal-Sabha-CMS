import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, Area, AreaChart } from 'recharts';
import { useChartTheme } from '@/hooks/useChartTheme';

interface Props { data: { month: string; present: number; absent: number }[] }

function TooltipContent({ active, payload, label, theme }: any) {
  if (!active || !payload?.length) return null;
  return (
    <div style={{ background: theme.tooltipBg, border: `1px solid ${theme.tooltipBorder}`, borderRadius: 12, padding: '10px 14px', boxShadow: '0 8px 24px rgba(0,0,0,0.15)' }}>
      <p style={{ color: theme.tooltipLabel, fontSize: 12, fontWeight: 600, marginBottom: 6 }}>{label}</p>
      {payload.map((p: any) => (
        <p key={p.name} style={{ color: p.color, fontSize: 13, fontWeight: 500 }}>{p.name}: <strong>{p.value}</strong></p>
      ))}
    </div>
  );
}

export function AttendanceTrendChart({ data }: Props) {
  const t = useChartTheme();
  return (
    <ResponsiveContainer width="100%" height={280}>
      <AreaChart data={data} margin={{ top: 4, right: 4, left: -20, bottom: 0 }}>
        <defs>
          <linearGradient id="presentGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="5%" stopColor="#22c55e" stopOpacity={t.dark ? 0.25 : 0.15} />
            <stop offset="95%" stopColor="#22c55e" stopOpacity={0} />
          </linearGradient>
          <linearGradient id="absentGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="5%" stopColor="#ef4444" stopOpacity={t.dark ? 0.2 : 0.12} />
            <stop offset="95%" stopColor="#ef4444" stopOpacity={0} />
          </linearGradient>
        </defs>
        <CartesianGrid strokeDasharray="3 3" stroke={t.grid} vertical={false} />
        <XAxis dataKey="month" tick={{ fill: t.axis, fontSize: 11 }} axisLine={false} tickLine={false} />
        <YAxis tick={{ fill: t.axis, fontSize: 11 }} axisLine={false} tickLine={false} />
        <Tooltip content={(p) => <TooltipContent {...p} theme={t} />} />
        <Legend wrapperStyle={{ fontSize: 12, paddingTop: 8, color: t.axis }} />
        <Area type="monotone" dataKey="present" stroke="#22c55e" fill="url(#presentGrad)" name="Present" strokeWidth={2.5} dot={false} activeDot={{ r: 5, fill: '#22c55e' }} />
        <Area type="monotone" dataKey="absent" stroke="#ef4444" fill="url(#absentGrad)" name="Absent" strokeWidth={2.5} dot={false} activeDot={{ r: 5, fill: '#ef4444' }} />
      </AreaChart>
    </ResponsiveContainer>
  );
}
