import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useState } from 'react';
import { Upload } from 'lucide-react';
import { Input } from '@/components/ui/Input';
import { Textarea } from '@/components/ui/Textarea';
import { Button } from '@/components/ui/Button';
import { Avatar } from '@/components/ui/Avatar';
import { compressImage } from '@/utils/image';
import type { Yuvak, YuvakFormData } from '@/types';

const schema = z.object({
  fullName: z.string().min(2, 'Name is required'),
  dob: z.string().min(1, 'Date of birth is required'),
  school: z.string().min(1, 'School is required'),
  standard: z.string().min(1, 'Standard is required'),
  address: z.string().min(1, 'Address is required'),
  fatherName: z.string().min(1, 'Father name is required'),
  fatherContact: z.string().min(10, 'Valid contact required'),
  motherName: z.string().min(1, 'Mother name is required'),
  motherContact: z.string().min(10, 'Valid contact required'),
  guardianName: z.string().optional(),
  guardianContact: z.string().optional(),
  karyakarta: z.string().optional(),
  joinDate: z.string().min(1, 'Join date is required'),
});

type FormValues = z.infer<typeof schema>;

interface YuvakFormProps {
  initial?: Yuvak;
  onSubmit: (data: YuvakFormData) => Promise<void>;
  onCancel: () => void;
}

export function YuvakForm({ initial, onSubmit, onCancel }: YuvakFormProps) {
  const [photo, setPhoto] = useState<string | undefined>(initial?.photo);
  const [submitting, setSubmitting] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      fullName: initial?.fullName ?? '',
      dob: initial?.dob ?? '',
      school: initial?.school ?? '',
      standard: initial?.standard ?? '',
      address: initial?.address ?? '',
      fatherName: initial?.fatherName ?? '',
      fatherContact: initial?.fatherContact ?? '',
      motherName: initial?.motherName ?? '',
      motherContact: initial?.motherContact ?? '',
      guardianName: initial?.guardianName ?? '',
      guardianContact: initial?.guardianContact ?? '',
      karyakarta: initial?.karyakarta ?? '',
      joinDate: initial?.joinDate ?? new Date().toISOString().split('T')[0],
    },
  });

  const handlePhoto = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const compressed = await compressImage(file);
      setPhoto(compressed);
    }
  };

  const submit = async (data: FormValues) => {
    setSubmitting(true);
    try {
      await onSubmit({
        ...data,
        guardianName: data.guardianName ?? '',
        guardianContact: data.guardianContact ?? '',
        karyakarta: data.karyakarta ?? '',
        photo,
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit(submit)} className="space-y-6">
      <div className="flex items-center gap-4">
        <Avatar src={photo} name={initial?.fullName ?? 'New'} size="lg" />
        <label className="cursor-pointer">
          <input type="file" accept="image/*" className="hidden" onChange={handlePhoto} />
          <span className="inline-flex items-center gap-2 rounded-lg border border-slate-300 px-4 py-2 text-sm hover:bg-slate-50 dark:border-slate-600 dark:hover:bg-slate-800">
            <Upload className="h-4 w-4" />
            Upload Photo
          </span>
        </label>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <Input label="Full Name" error={errors.fullName?.message} {...register('fullName')} />
        <Input label="Date of Birth" type="date" error={errors.dob?.message} {...register('dob')} />
        <Input label="School" error={errors.school?.message} {...register('school')} />
        <Input label="Standard" error={errors.standard?.message} {...register('standard')} />
        <Input label="Join Date" type="date" error={errors.joinDate?.message} {...register('joinDate')} />
      </div>

      <Textarea label="Address" rows={2} error={errors.address?.message} {...register('address')} />

      <div className="grid gap-4 sm:grid-cols-2">
        <Input label="Father Name" error={errors.fatherName?.message} {...register('fatherName')} />
        <Input label="Father Contact" error={errors.fatherContact?.message} {...register('fatherContact')} />
        <Input label="Mother Name" error={errors.motherName?.message} {...register('motherName')} />
        <Input label="Mother Contact" error={errors.motherContact?.message} {...register('motherContact')} />
        <Input label="Guardian Name" {...register('guardianName')} />
        <Input label="Guardian Contact" {...register('guardianContact')} />
        <Input label="Karyakarta Name" placeholder="Bal Sabha karyakarta" {...register('karyakarta')} />
      </div>

      <div className="flex justify-end gap-3">
        <Button type="button" variant="outline" onClick={onCancel}>
          Cancel
        </Button>
        <Button type="submit" disabled={submitting}>
          {submitting ? 'Saving...' : initial ? 'Update Yuvak' : 'Add Yuvak'}
        </Button>
      </div>
    </form>
  );
}
