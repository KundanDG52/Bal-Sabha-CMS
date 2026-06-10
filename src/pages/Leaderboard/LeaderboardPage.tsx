import { useMemo } from 'react';
import { Trophy, TrendingUp } from 'lucide-react';
import { Card } from '@/components/ui/Card';
import { Avatar } from '@/components/ui/Avatar';
import { Badge } from '@/components/ui/Badge';
import { useAsyncData } from '@/hooks/useLiveQuery';
import * as pointService from '@/services/pointService';
import { getAllYuvaks } from '@/services/yuvakService';
import type { LeaderboardEntry } from '@/types';

export function LeaderboardPage() {
  const now = new Date();
  const month = now.getMonth();
  const year = now.getFullYear();

  const { data: top10 } = useAsyncData(async () => {
    const [board, yuvaks] = await Promise.all([
      pointService.getLeaderboard(10),
      getAllYuvaks(),
    ]);
    return board.map((entry, i): LeaderboardEntry => {
      const y = yuvaks.find((yv) => yv.id === entry.yuvakId);
      return {
        rank: i + 1,
        yuvakId: entry.yuvakId,
        fullName: y?.fullName ?? 'Unknown',
        photo: y?.photo,
        points: entry.points,
      };
    });
  }, []);

  const { data: monthly } = useAsyncData(
    () => pointService.getMonthlyRanking(month, year),
    [month, year]
  );

  const { data: yearly } = useAsyncData(
    () => pointService.getYearlyRanking(year),
    [year]
  );

  const { data: mostImproved } = useAsyncData(
    () => pointService.getMostImproved(),
    []
  );

  const { data: yuvaks } = useAsyncData(() => getAllYuvaks(), []);

  const monthlyEntries = useMemo(() => {
    if (!monthly || !yuvaks) return [];
    return monthly.slice(0, 10).map((e, i) => ({
      rank: i + 1,
      name: yuvaks.find((y) => y.id === e.yuvakId)?.fullName ?? 'Unknown',
      points: e.points,
    }));
  }, [monthly, yuvaks]);

  const yearlyEntries = useMemo(() => {
    if (!yearly || !yuvaks) return [];
    return yearly.slice(0, 10).map((e, i) => ({
      rank: i + 1,
      name: yuvaks.find((y) => y.id === e.yuvakId)?.fullName ?? 'Unknown',
      points: e.points,
    }));
  }, [yearly, yuvaks]);

  const improvedName = mostImproved
    ? yuvaks?.find((y) => y.id === mostImproved.yuvakId)?.fullName
    : null;

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-50">Leaderboard</h1>
        <p className="mt-0.5 text-sm text-slate-500">Top performers and rankings</p>
      </div>

      {improvedName && mostImproved && (
        <div className="flex items-center gap-4 rounded-xl border border-amber-200 bg-gradient-to-r from-amber-50 to-yellow-50 p-4 shadow-sm dark:border-amber-800/50 dark:from-amber-900/20 dark:to-yellow-900/10">
          <div className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-xl bg-amber-100 dark:bg-amber-900/40">
            <TrendingUp className="h-5 w-5 text-amber-600 dark:text-amber-400" />
          </div>
          <div>
            <p className="text-sm font-semibold text-amber-800 dark:text-amber-300">Most Improved This Month</p>
            <p className="text-sm text-slate-600 dark:text-slate-400">
              {improvedName} <span className="font-semibold text-amber-600 dark:text-amber-400">+{mostImproved.improvement} pts</span>
            </p>
          </div>
        </div>
      )}

      <Card title="Top 10 Overall">
        <div className="space-y-3">
          {top10?.map((entry) => (
            <LeaderboardRow key={entry.yuvakId} entry={entry} />
          ))}
          {!top10?.length && <p className="text-center text-slate-500 py-8">No points recorded yet</p>}
        </div>
      </Card>

      <div className="grid gap-6 md:grid-cols-2">
        <Card title="Monthly Ranking">
          <RankingList entries={monthlyEntries} />
        </Card>
        <Card title="Yearly Ranking">
          <RankingList entries={yearlyEntries} />
        </Card>
      </div>
    </div>
  );
}

const rankStyles: Record<number, string> = {
  1: 'bg-amber-100 text-amber-700 ring-1 ring-amber-300 dark:bg-amber-900/50 dark:text-amber-300 dark:ring-amber-700',
  2: 'bg-slate-200 text-slate-700 ring-1 ring-slate-300 dark:bg-slate-700 dark:text-slate-200 dark:ring-slate-500',
  3: 'bg-orange-100 text-orange-700 ring-1 ring-orange-200 dark:bg-orange-900/50 dark:text-orange-300 dark:ring-orange-700',
};

function LeaderboardRow({ entry }: { entry: LeaderboardEntry }) {
  const isTop3 = entry.rank <= 3;
  return (
    <div className={`flex items-center gap-4 rounded-xl p-3 transition-colors ${isTop3 ? 'bg-slate-50 dark:bg-slate-800/50' : 'hover:bg-slate-50 dark:hover:bg-slate-800/30'}`}>
      <span
        className={`flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-full text-sm font-bold ${
          rankStyles[entry.rank] ?? 'bg-slate-100 text-slate-500 dark:bg-slate-800 dark:text-slate-400'
        }`}
      >
        {entry.rank === 1 ? <Trophy className="h-4 w-4" /> : entry.rank}
      </span>
      <Avatar src={entry.photo} name={entry.fullName} />
      <span className="flex-1 text-sm font-semibold text-slate-800 dark:text-slate-200">{entry.fullName}</span>
      <span className="inline-flex items-center rounded-full bg-primary-50 px-2.5 py-0.5 text-xs font-semibold text-primary-700 dark:bg-primary-900/30 dark:text-primary-300">
        {entry.points} pts
      </span>
    </div>
  );
}

function RankingList({ entries }: { entries: { rank: number; name: string; points: number }[] }) {
  if (!entries.length) return <p className="py-6 text-center text-sm text-slate-500">No data</p>;
  return (
    <ol className="space-y-1.5">
      {entries.map((e) => (
        <li key={e.rank} className="flex items-center gap-3 rounded-lg px-3 py-2 text-sm hover:bg-slate-50 dark:hover:bg-slate-800/40">
          <span className="w-5 text-right text-xs font-bold text-slate-400">#{e.rank}</span>
          <span className="flex-1 font-medium text-slate-700 dark:text-slate-300">{e.name}</span>
          <span className="font-semibold text-primary-600 dark:text-primary-400">{e.points}</span>
        </li>
      ))}
    </ol>
  );
}
