import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useState } from 'react';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';
import { Button } from '@/components/ui/Button';
import { CATEGORY_LABELS } from '@/utils/points';
import type { PointCategory, PointFormData, Yuvak } from '@/types';
import { toISODate } from '@/utils/date';

const schema = z.object({
  yuvakId: z.string().min(1),
  category: z.string().min(1),
  description: z.string().min(1),
  date: z.string().min(1),
  customPoints: z.coerce.number().optional(),
});

type FormValues = z.infer<typeof schema>;

interface PointFormProps {
  yuvaks: Yuvak[];
  onSubmit: (data: PointFormData, customPoints?: number) => Promise<void>;
  onCancel: () => void;
}

export function PointForm({ yuvaks, onSubmit, onCancel }: PointFormProps) {
  const [submitting, setSubmitting] = useState(false);
  const [category, setCategory] = useState<PointCategory>('attendance');

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      yuvakId: '',
      category: 'attendance',
      description: '',
      date: toISODate(),
    },
  });

  const categoryOptions = Object.entries(CATEGORY_LABELS).map(([value, label]) => ({
    value,
    label,
  }));

  const submit = async (data: FormValues) => {
    setSubmitting(true);
    try {
      await onSubmit(
        {
          yuvakId: data.yuvakId,
          category: data.category as PointCategory,
          description: data.description,
          date: data.date,
        },
        data.category === 'manual' ? data.customPoints : undefined
      );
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
      />
      <Select
        label="Category"
        options={categoryOptions}
        error={errors.category?.message}
        {...register('category', {
          onChange: (e) => setCategory(e.target.value as PointCategory),
        })}
      />
      {category === 'manual' && (
        <Input label="Custom Points" type="number" {...register('customPoints')} />
      )}
      <Input label="Description" error={errors.description?.message} {...register('description')} />
      <Input label="Date" type="date" error={errors.date?.message} {...register('date')} />
      <div className="flex justify-end gap-3">
        <Button type="button" variant="outline" onClick={onCancel}>
          Cancel
        </Button>
        <Button type="submit" disabled={submitting}>
          {submitting ? 'Awarding...' : 'Award Points'}
        </Button>
      </div>
    </form>
  );
}
