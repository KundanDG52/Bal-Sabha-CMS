import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from 'recharts';
import { useChartTheme } from '@/hooks/useChartTheme';

interface Props { data: { month: string; count: number }[] }

export function NewYuvaksChart({ data }: Props) {
  const t = useChartTheme();
  const max = Math.max(...data.map((d) => d.count), 1);
  return (
    <ResponsiveContainer width="100%" height={240}>
      <BarChart data={data} margin={{ top: 4, right: 4, left: -20, bottom: 0 }}>
        <CartesianGrid strokeDasharray="3 3" stroke={t.grid} vertical={false} />
        <XAxis dataKey="month" tick={{ fill: t.axis, fontSize: 11 }} axisLine={false} tickLine={false} />
        <YAxis tick={{ fill: t.axis, fontSize: 11 }} axisLine={false} tickLine={false} allowDecimals={false} />
        <Tooltip
          contentStyle={{ background: t.tooltipBg, border: `1px solid ${t.tooltipBorder}`, borderRadius: 12, color: t.tooltipText, fontSize: 13, boxShadow: '0 8px 24px rgba(0,0,0,0.15)' }}
          labelStyle={{ color: t.tooltipLabel, fontWeight: 600, fontSize: 12 }}
          cursor={{ fill: t.dark ? 'rgba(139,92,246,0.08)' : 'rgba(139,92,246,0.05)' }}
        />
        <Bar dataKey="count" name="New Yuvaks" radius={[6, 6, 0, 0]}>
          {data.map((entry, i) => {
            const intensity = 0.4 + (entry.count / max) * 0.6;
            return <Cell key={i} fill={t.dark ? `rgba(139,92,246,${intensity})` : `rgba(124,58,237,${intensity})`} />;
          })}
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  );
}
