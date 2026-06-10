import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useState } from 'react';
import { Input } from '@/components/ui/Input';
import { Textarea } from '@/components/ui/Textarea';
import { Select } from '@/components/ui/Select';
import { Button } from '@/components/ui/Button';
import type { ResultRecord, ResultFormData, Yuvak } from '@/types';

const schema = z.object({
  yuvakId: z.string().min(1, 'Select a Yuvak'),
  year: z.coerce.number().min(2000).max(2100),
  overallPercentage: z.coerce.number().min(0).max(100),
  favouriteSubject: z.string().min(1),
  weakSubject: z.string().min(1),
  remarks: z.string(),
});

type FormValues = z.infer<typeof schema>;

interface ResultFormProps {
  yuvaks: Yuvak[];
  initial?: ResultRecord;
  onSubmit: (data: ResultFormData) => Promise<void>;
  onCancel: () => void;
}

export function ResultForm({ yuvaks, initial, onSubmit, onCancel }: ResultFormProps) {
  const [submitting, setSubmitting] = useState(false);
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      yuvakId: initial?.yuvakId ?? '',
      year: initial?.year ?? new Date().getFullYear(),
      overallPercentage: initial?.overallPercentage ?? 0,
      favouriteSubject: initial?.favouriteSubject ?? '',
      weakSubject: initial?.weakSubject ?? '',
      remarks: initial?.remarks ?? '',
    },
  });

  const submit = async (data: FormValues) => {
    setSubmitting(true);
    try {
      await onSubmit(data);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit(submit)} className="space-y-4">
      <Select
        label="Yuvak"
        options={[
          { value: '', label: 'Select Yuvak' },
          ...yuvaks.map((y) => ({ value: y.id, label: y.fullName })),
        ]}
        error={errors.yuvakId?.message}
        {...register('yuvakId')}
        disabled={!!initial}
      />
      <div className="grid gap-4 sm:grid-cols-2">
        <Input label="Year" type="number" error={errors.year?.message} {...register('year')} />
        <Input
          label="Overall %"
          type="number"
          step="0.01"
          error={errors.overallPercentage?.message}
          {...register('overallPercentage')}
        />
        <Input label="Favourite Subject" error={errors.favouriteSubject?.message} {...register('favouriteSubject')} />
        <Input label="Weak Subject" error={errors.weakSubject?.message} {...register('weakSubject')} />
      </div>
      <Textarea label="Remarks" rows={3} {...register('remarks')} />
      <div className="flex justify-end gap-3">
        <Button type="button" variant="outline" onClick={onCancel}>
          Cancel
        </Button>
        <Button type="submit" disabled={submitting}>
          {submitting ? 'Saving...' : initial ? 'Update' : 'Add Result'}
        </Button>
      </div>
    </form>
  );
}
