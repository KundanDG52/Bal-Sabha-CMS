import { useEffect, useMemo, useState } from 'react';
import { Users, UserCircle, ChevronDown, ChevronUp } from 'lucide-react';
import { Avatar } from '@/components/ui/Avatar';
import { Badge } from '@/components/ui/Badge';
import { Input } from '@/components/ui/Input';
import { EmptyState } from '@/components/ui/EmptyState';
import { useYuvakStore } from '@/store/yuvakStore';
import type { Yuvak } from '@/types';

function KaryakartaCard({ name, yuvaks }: { name: string; yuvaks: Yuvak[] }) {
  const [open, setOpen] = useState(true);
  return (
    <div className="card-base overflow-hidden">
      <button
        className="flex w-full items-center justify-between gap-3 px-5 py-4 text-left hover:bg-slate-50 dark:hover:bg-violet-950/30 transition-colors"
        onClick={() => setOpen((o) => !o)}
      >
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-full bg-linear-to-br from-primary-500 to-primary-700 shadow-sm">
            <UserCircle className="h-5 w-5 text-white" />
          </div>
          <div>
            <p className="font-semibold text-slate-900 dark:text-white">{name}</p>
            <p className="text-xs text-slate-500 dark:text-slate-400">{yuvaks.length} bal yuvak{yuvaks.length !== 1 ? 's' : ''}</p>
          </div>
        </div>
        {open ? <ChevronUp className="h-4 w-4 text-slate-400" /> : <ChevronDown className="h-4 w-4 text-slate-400" />}
      </button>
      {open && (
        <div className="border-t border-slate-100 dark:border-violet-900/20 divide-y divide-slate-100 dark:divide-violet-900/20">
          {yuvaks.map((y) => (
            <div key={y.id} className="flex items-center gap-3 px-5 py-3 hover:bg-slate-50 dark:hover:bg-violet-950/20 transition-colors">
              <Avatar src={y.photo} name={y.fullName} size="sm" />
              <div className="flex-1 min-w-0">
                <p className="font-medium text-slate-900 dark:text-slate-100 text-sm truncate">{y.fullName}</p>
                <p className="text-xs text-slate-500 dark:text-slate-400 truncate">{y.school}</p>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <Badge variant="info">{y.standard}</Badge>
                <span className="text-xs text-slate-400">{y.age}y</span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export function KaryakartaPage() {
  const { yuvaks, loading, loadYuvaks } = useYuvakStore();
  const [search, setSearch] = useState('');

  useEffect(() => { loadYuvaks(); }, [loadYuvaks]);

  const grouped = useMemo(() => {
    const q = search.toLowerCase().trim();
    const map = new Map<string, Yuvak[]>();
    for (const y of yuvaks) {
      const key = y.karyakarta?.trim() || 'Unassigned';
      if (!map.has(key)) map.set(key, []);
      map.get(key)!.push(y);
    }
    return Array.from(map.entries())
      .filter(([name, ys]) => !q || name.toLowerCase().includes(q) || ys.some((y) => y.fullName.toLowerCase().includes(q)))
      .map(([name, ys]) => ({ name, yuvaks: q ? ys.filter((y) => name.toLowerCase().includes(q) || y.fullName.toLowerCase().includes(q)) : ys }))
      .sort((a, b) => a.name === 'Unassigned' ? 1 : b.name === 'Unassigned' ? -1 : a.name.localeCompare(b.name));
  }, [yuvaks, search]);

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h1 className="page-title">Karyakarta Follow-up</h1>
        <p className="page-subtitle">Bal yuvaks grouped under each karyakarta</p>
      </div>
      <div className="flex items-center gap-4">
        <Input placeholder="Search karyakarta or yuvak..." value={search} onChange={(e) => setSearch(e.target.value)} className="max-w-sm" />
        <span className="text-sm text-slate-500 dark:text-slate-400">{grouped.length} karyakarta{grouped.length !== 1 ? 's' : ''}</span>
      </div>
      {loading ? (
        <p className="text-slate-500 dark:text-slate-400 animate-pulse">Loading...</p>
      ) : grouped.length === 0 ? (
        <EmptyState icon={Users} title="No karyakartas found" description="Assign karyakartas to yuvaks from the Yuvak Data Manager" />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {grouped.map(({ name, yuvaks: ys }) => <KaryakartaCard key={name} name={name} yuvaks={ys} />)}
        </div>
      )}
    </div>
  );
}
