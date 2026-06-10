import { useEffect, useState, useMemo } from 'react';
import { createColumnHelper } from '@tanstack/react-table';
import { Plus, Pencil, Trash2 } from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Dialog } from '@/components/ui/Dialog';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';
import { DataTable } from '@/components/tables/DataTable';
import { ResultForm } from '@/components/forms/ResultForm';
import { ResultGrowthChart } from '@/components/charts/ResultGrowthChart';
import { useYuvakStore } from '@/store/yuvakStore';
import * as resultService from '@/services/resultService';
import type { ResultRecord, ResultFormData } from '@/types';
import { useAsyncData } from '@/hooks/useLiveQuery';

const columnHelper = createColumnHelper<ResultRecord & { yuvakName?: string }>();

export function ResultsPage() {
  const { yuvaks, loadYuvaks } = useYuvakStore();
  const [results, setResults] = useState<(ResultRecord & { yuvakName?: string })[]>([]);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editing, setEditing] = useState<ResultRecord | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<ResultRecord | null>(null);

  const { data: growthData } = useAsyncData(async () => {
    const all = await resultService.getAllResults();
    const yearMap = new Map<number, number[]>();
    for (const r of all) {
      const arr = yearMap.get(r.year) ?? [];
      arr.push(r.overallPercentage);
      yearMap.set(r.year, arr);
    }
    return [...yearMap.entries()]
      .sort(([a], [b]) => a - b)
      .map(([year, pcts]) => ({
        year: String(year),
        avgPercentage: Math.round(pcts.reduce((s, p) => s + p, 0) / pcts.length),
      }));
  }, []);

  const loadResults = async () => {
    const all = await resultService.getAllResults();
    setResults(
      all.map((r) => ({
        ...r,
        yuvakName: yuvaks.find((y) => y.id === r.yuvakId)?.fullName ?? 'Unknown',
      }))
    );
  };

  useEffect(() => {
    loadYuvaks();
  }, [loadYuvaks]);

  useEffect(() => {
    if (yuvaks.length >= 0) loadResults();
  }, [yuvaks]);

  const columns = useMemo(
    () => [
      columnHelper.accessor('yuvakName', { header: 'Yuvak' }),
      columnHelper.accessor('year', { header: 'Year' }),
      columnHelper.accessor('overallPercentage', {
        header: '%',
        cell: ({ getValue }) => `${getValue()}%`,
      }),
      columnHelper.accessor('favouriteSubject', { header: 'Best' }),
      columnHelper.accessor('weakSubject', { header: 'Weak' }),
      columnHelper.display({
        id: 'actions',
        header: 'Actions',
        cell: ({ row }) => (
          <div className="flex gap-1">
            <Button variant="ghost" size="sm" onClick={() => { setEditing(row.original); setDialogOpen(true); }}>
              <Pencil className="h-4 w-4" />
            </Button>
            <Button variant="ghost" size="sm" onClick={() => setDeleteTarget(row.original)}>
              <Trash2 className="h-4 w-4 text-red-500" />
            </Button>
          </div>
        ),
      }),
    ],
    []
  );

  const handleSubmit = async (data: ResultFormData) => {
    if (editing) {
      await resultService.updateResult(editing.id, data);
      toast.success('Result updated');
    } else {
      await resultService.createResult(data);
      toast.success('Result added');
    }
    setDialogOpen(false);
    setEditing(null);
    loadResults();
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    await resultService.deleteResult(deleteTarget.id);
    toast.success('Result deleted');
    setDeleteTarget(null);
    loadResults();
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-50">Result Tracker</h1>
          <p className="mt-0.5 text-sm text-slate-500">Track academic growth year-wise</p>
        </div>
        <Button onClick={() => { setEditing(null); setDialogOpen(true); }}>
          <Plus className="h-4 w-4" /> Add Result
        </Button>
      </div>

      {growthData && growthData.length > 0 && (
        <Card title="Growth Chart">
          <ResultGrowthChart data={growthData} />
        </Card>
      )}

      <DataTable data={results} columns={columns} />

      <Dialog
        open={dialogOpen}
        onClose={() => { setDialogOpen(false); setEditing(null); }}
        title={editing ? 'Edit Result' : 'Add Result'}
        size="lg"
      >
        <ResultForm
          yuvaks={yuvaks}
          initial={editing ?? undefined}
          onSubmit={handleSubmit}
          onCancel={() => { setDialogOpen(false); setEditing(null); }}
        />
      </Dialog>

      <ConfirmDialog
        open={!!deleteTarget}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
        title="Delete Result"
        message="Are you sure you want to delete this result record?"
      />
    </div>
  );
}
