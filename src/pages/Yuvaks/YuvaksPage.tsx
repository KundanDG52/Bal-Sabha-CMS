import { useEffect, useState, useMemo } from 'react';
import { createColumnHelper } from '@tanstack/react-table';
import { Plus, Download, Upload, Eye, Pencil, Trash2, QrCode } from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';
import { Dialog } from '@/components/ui/Dialog';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';
import { Sheet } from '@/components/ui/Sheet';
import { DataTable } from '@/components/tables/DataTable';
import { YuvakForm } from '@/components/forms/YuvakForm';
import { Avatar } from '@/components/ui/Avatar';
import { Badge } from '@/components/ui/Badge';
import { EmptyState } from '@/components/ui/EmptyState';
import { Users } from 'lucide-react';
import { useYuvakStore } from '@/store/yuvakStore';
import { useUIStore } from '@/store/uiStore';
import * as yuvakService from '@/services/yuvakService';
import { exportYuvaksToExcel, importYuvaksFromExcel } from '@/services/excelService';
import { formatDate } from '@/utils/date';
import type { Yuvak, YuvakFormData } from '@/types';

const columnHelper = createColumnHelper<Yuvak>();

export function YuvaksPage() {
  const { yuvaks, loading, loadYuvaks, searchQuery, setSearchQuery, standardFilter, setStandardFilter, getFilteredYuvaks } =
    useYuvakStore();
  const globalSearch = useUIStore((s) => s.globalSearch);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [qrOpen, setQrOpen] = useState(false);
  const [editing, setEditing] = useState<Yuvak | null>(null);
  const [viewing, setViewing] = useState<Yuvak | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Yuvak | null>(null);

  useEffect(() => {
    loadYuvaks();
  }, [loadYuvaks]);

  useEffect(() => {
    if (globalSearch) setSearchQuery(globalSearch);
  }, [globalSearch, setSearchQuery]);

  const filtered = useMemo(() => getFilteredYuvaks(), [yuvaks, searchQuery, standardFilter, getFilteredYuvaks]);

  const standards = useMemo(
    () => [...new Set(yuvaks.map((y) => y.standard))].sort().map((s) => ({ value: s, label: s })),
    [yuvaks]
  );

  const columns = useMemo(
    () => [
      columnHelper.display({
        id: 'photo',
        header: '',
        cell: ({ row }) => <Avatar src={row.original.photo} name={row.original.fullName} size="sm" />,
      }),
      columnHelper.accessor('fullName', { header: 'Name', enableSorting: true }),
      columnHelper.accessor('standard', { header: 'Std' }),
      columnHelper.accessor('school', { header: 'School' }),
      columnHelper.accessor('age', { header: 'Age' }),
      columnHelper.accessor('fatherContact', { header: 'Contact' }),
      columnHelper.display({
        id: 'actions',
        header: 'Actions',
        cell: ({ row }) => (
          <div className="flex gap-1">
            <Button variant="ghost" size="sm" onClick={() => { setViewing(row.original); setProfileOpen(true); }}>
              <Eye className="h-4 w-4" />
            </Button>
            <Button variant="ghost" size="sm" onClick={() => { setEditing(row.original); setDialogOpen(true); }}>
              <Pencil className="h-4 w-4" />
            </Button>
            <Button variant="ghost" size="sm" onClick={() => { setViewing(row.original); setQrOpen(true); }}>
              <QrCode className="h-4 w-4" />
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

  const handleSubmit = async (data: YuvakFormData) => {
    if (editing) {
      await yuvakService.updateYuvak(editing.id, data);
      toast.success('Yuvak updated');
    } else {
      await yuvakService.createYuvak(data);
      toast.success('Yuvak added');
    }
    setDialogOpen(false);
    setEditing(null);
    loadYuvaks();
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    await yuvakService.deleteYuvak(deleteTarget.id);
    toast.success('Yuvak deleted');
    setDeleteTarget(null);
    loadYuvaks();
  };

  const handleImport = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const items = await importYuvaksFromExcel(file);
    for (const item of items) {
      await yuvakService.createYuvak(item);
    }
    toast.success(`Imported ${items.length} yuvaks`);
    loadYuvaks();
    e.target.value = '';
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="page-title">Yuvak Data Manager</h1>
          <p className="page-subtitle">Manage all yuvak profiles</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button variant="outline" onClick={() => exportYuvaksToExcel(yuvaks)}>
            <Download className="h-4 w-4" /> Export
          </Button>
          <label>
            <input type="file" accept=".xlsx,.xls" className="hidden" onChange={handleImport} />
            <span className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-slate-300 px-4 py-2 text-sm hover:bg-slate-50 dark:border-slate-600 dark:hover:bg-slate-800">
              <Upload className="h-4 w-4" /> Import
            </span>
          </label>
          <Button onClick={() => { setEditing(null); setDialogOpen(true); }}>
            <Plus className="h-4 w-4" /> Add Yuvak
          </Button>
        </div>
      </div>

      <div className="flex flex-col gap-4 sm:flex-row">
        <Input
          placeholder="Search by name, school..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="max-w-xs"
        />
        <Select
          options={[{ value: '', label: 'All Standards' }, ...standards]}
          value={standardFilter}
          onChange={(e) => setStandardFilter(e.target.value)}
          className="max-w-xs"
        />
      </div>

      {loading ? (
        <p className="text-slate-500">Loading...</p>
      ) : filtered.length === 0 ? (
        <EmptyState
          icon={Users}
          title="No yuvaks found"
          description="Add your first yuvak to get started"
          action={
            <Button onClick={() => setDialogOpen(true)}>
              <Plus className="h-4 w-4" /> Add Yuvak
            </Button>
          }
        />
      ) : (
        <DataTable data={filtered} columns={columns} globalFilter={searchQuery} />
      )}

      <Dialog
        open={dialogOpen}
        onClose={() => { setDialogOpen(false); setEditing(null); }}
        title={editing ? 'Edit Yuvak' : 'Add Yuvak'}
        size="xl"
      >
        <YuvakForm
          initial={editing ?? undefined}
          onSubmit={handleSubmit}
          onCancel={() => { setDialogOpen(false); setEditing(null); }}
        />
      </Dialog>

      <Sheet open={profileOpen} onClose={() => setProfileOpen(false)} title="Yuvak Profile">
        {viewing && (
          <div className="space-y-6">
            <div className="flex flex-col items-center gap-3 rounded-2xl bg-linear-to-br from-primary-50 to-white p-6 text-center dark:from-primary-950/30 dark:to-violet-950/20 border border-primary-100 dark:border-violet-900/30">
              <Avatar src={viewing.photo} name={viewing.fullName} size="lg" />
              <div>
                <h3 className="text-xl font-bold text-slate-900 dark:text-white">{viewing.fullName}</h3>
                <div className="mt-1.5 flex items-center justify-center gap-2">
                  <Badge variant="info">{viewing.standard}</Badge>
                  <Badge variant="default">{viewing.school}</Badge>
                </div>
              </div>
            </div>
            <dl className="overflow-hidden rounded-xl border border-slate-200 dark:border-violet-900/30">
              {[
                ['Age', `${viewing.age} years`],
                ['Date of Birth', formatDate(viewing.dob)],
                ['School', viewing.school],
                ['Address', viewing.address],
                ['Father', `${viewing.fatherName} · ${viewing.fatherContact}`],
                ['Mother', `${viewing.motherName} · ${viewing.motherContact}`],
                ['Guardian', `${viewing.guardianName} · ${viewing.guardianContact}`],
                ...(viewing.karyakarta ? [['Karyakarta', viewing.karyakarta]] : []),
                ['Joined On', formatDate(viewing.joinDate)],
              ].map(([k, v], i) => (
                <div key={k as string} className={`flex gap-4 px-4 py-3 text-sm border-t border-slate-100 dark:border-violet-900/20 ${i % 2 === 0 ? 'bg-slate-50 dark:bg-violet-950/20' : 'bg-white dark:bg-transparent'}`}>
                  <dt className="w-28 shrink-0 font-medium text-slate-500 dark:text-violet-300">{k}</dt>
                  <dd className="flex-1 font-medium text-slate-800 dark:text-slate-200">{v}</dd>
                </div>
              ))}
            </dl>
          </div>
        )}
      </Sheet>

      <Dialog open={qrOpen} onClose={() => setQrOpen(false)} title="QR Code" size="sm">
        {viewing?.qrCode && (
          <div className="flex flex-col items-center gap-4">
            <img src={viewing.qrCode} alt="QR" className="h-48 w-48" />
            <p className="text-xs text-slate-500 font-mono">{viewing.id}</p>
          </div>
        )}
      </Dialog>

      <ConfirmDialog
        open={!!deleteTarget}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
        title="Delete Yuvak"
        message={`Are you sure you want to delete ${deleteTarget?.fullName}? This will also remove all related records.`}
      />
    </div>
  );
}
