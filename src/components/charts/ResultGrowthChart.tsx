import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { useChartTheme } from '@/hooks/useChartTheme';

interface Props { data: { year: string; avgPercentage: number }[] }

export function ResultGrowthChart({ data }: Props) {
  const t = useChartTheme();
  return (
    <ResponsiveContainer width="100%" height={240}>
      <AreaChart data={data} margin={{ top: 4, right: 4, left: -20, bottom: 0 }}>
        <defs>
          <linearGradient id="resultGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="5%" stopColor="#8b5cf6" stopOpacity={t.dark ? 0.3 : 0.18} />
            <stop offset="95%" stopColor="#8b5cf6" stopOpacity={0} />
          </linearGradient>
        </defs>
        <CartesianGrid strokeDasharray="3 3" stroke={t.grid} vertical={false} />
        <XAxis dataKey="year" tick={{ fill: t.axis, fontSize: 11 }} axisLine={false} tickLine={false} />
        <YAxis domain={[0, 100]} tick={{ fill: t.axis, fontSize: 11 }} axisLine={false} tickLine={false} />
        <Tooltip
          contentStyle={{ background: t.tooltipBg, border: `1px solid ${t.tooltipBorder}`, borderRadius: 12, color: t.tooltipText, fontSize: 13, boxShadow: '0 8px 24px rgba(0,0,0,0.15)' }}
          labelStyle={{ color: t.tooltipLabel, fontWeight: 600, fontSize: 12 }}
        />
        <Area type="monotone" dataKey="avgPercentage" stroke="#8b5cf6" fill="url(#resultGrad)" name="Avg %" strokeWidth={2.5} dot={false} activeDot={{ r: 5, fill: '#8b5cf6' }} />
      </AreaChart>
    </ResponsiveContainer>
  );
}
