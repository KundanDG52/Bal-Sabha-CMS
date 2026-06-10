import { Users, UserCheck, UserX, Cake, Trophy, Star } from 'lucide-react';
import { StatCard } from '@/components/cards/StatCard';
import { BirthdayWidget } from '@/components/cards/BirthdayWidget';
import { Card } from '@/components/ui/Card';
import { CardSkeleton } from '@/components/ui/Skeleton';
import { AttendanceTrendChart } from '@/components/charts/AttendanceTrendChart';
import { ResultGrowthChart } from '@/components/charts/ResultGrowthChart';
import { NewYuvaksChart } from '@/components/charts/NewYuvaksChart';
import { TopPointsChart } from '@/components/charts/TopPointsChart';
import { useAsyncData } from '@/hooks/useLiveQuery';
import * as dashboardService from '@/services/dashboardService';
import { getAllYuvaks } from '@/services/yuvakService';
import { isUpcomingBirthday, sortByUpcomingBirthday } from '@/utils/birthday';

export function DashboardPage() {
  const { data: stats, loading: statsLoading } = useAsyncData(
    () => dashboardService.getDashboardStats(),
    []
  );
  const { data: attendanceTrend, loading: attLoading } = useAsyncData(
    () => dashboardService.getAttendanceTrend(),
    []
  );
  const { data: resultTrend, loading: resLoading } = useAsyncData(
    () => dashboardService.getResultGrowthTrend(),
    []
  );
  const { data: newYuvaks, loading: newLoading } = useAsyncData(
    () => dashboardService.getMonthlyNewYuvaks(),
    []
  );
  const { data: topPoints, loading: topLoading } = useAsyncData(
    () => dashboardService.getTop10PointHolders(),
    []
  );
  const { data: birthdayYuvaks } = useAsyncData(async () => {
    const yuvaks = await getAllYuvaks();
    return sortByUpcomingBirthday(yuvaks.filter((y) => isUpcomingBirthday(y.dob, 30)));
  }, []);

  if (statsLoading) {
    return (
      <div className="space-y-6">
        <h1 className="text-2xl font-bold">Dashboard</h1>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, i) => (
            <CardSkeleton key={i} />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h1 className="page-title">Dashboard</h1>
        <p className="page-subtitle">Overview of Bal Sabha management</p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <StatCard title="Total Yuvaks" value={stats?.totalYuvaks ?? 0} icon={Users} variant="info" />
        <StatCard title="Present Today" value={stats?.presentToday ?? 0} icon={UserCheck} variant="success" />
        <StatCard title="Absent Today" value={stats?.absentToday ?? 0} icon={UserX} variant="danger" />
        <StatCard title="Upcoming Birthdays" value={stats?.upcomingBirthdays ?? 0} icon={Cake} variant="warning" />
        <StatCard
          title="Top Performer"
          value={stats?.topPerformer?.name ?? '—'}
          icon={Trophy}
          trend={stats?.topPerformer ? `${stats.topPerformer.points} pts` : undefined}
          variant="default"
        />
        <StatCard title="Total Points Awarded" value={stats?.totalPointsAwarded ?? 0} icon={Star} variant="info" />
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2 space-y-6">
          <Card title="Attendance Trend">
            {!attLoading && attendanceTrend && <AttendanceTrendChart data={attendanceTrend} />}
          </Card>
          <div className="grid gap-6 md:grid-cols-2">
            <Card title="Result Growth Trend">
              {!resLoading && resultTrend && <ResultGrowthChart data={resultTrend} />}
            </Card>
            <Card title="Monthly New Yuvaks">
              {!newLoading && newYuvaks && <NewYuvaksChart data={newYuvaks} />}
            </Card>
          </div>
          <Card title="Top 10 Point Holders">
            {!topLoading && topPoints && (
              <TopPointsChart data={topPoints.map((p) => ({ name: p.name.split(' ')[0], points: p.points }))} />
            )}
          </Card>
        </div>
        <BirthdayWidget yuvaks={birthdayYuvaks ?? []} />
      </div>
    </div>
  );
}
