import type { PointCategory } from '@/types';

export const POINT_RULES: Record<
  Exclude<PointCategory, 'manual' | 'academic85' | 'academic90' | 'academic95'>,
  number
> = {
  attendance: 50,
  newYuvak: 100,
  whiteShirt: 50,
  discipline: 100,
};

export function getAcademicPoints(percentage: number): number {
  if (percentage >= 95) return 369;
  if (percentage >= 90) return 250;
  if (percentage >= 85) return 200;
  return 0;
}

export function getAcademicCategory(percentage: number): PointCategory | null {
  if (percentage >= 95) return 'academic95';
  if (percentage >= 90) return 'academic90';
  if (percentage >= 85) return 'academic85';
  return null;
}

export function calculatePoints(
  category: PointCategory,
  academicPercentage?: number
): number {
  if (category === 'manual') return 0;
  if (category === 'academic85' || category === 'academic90' || category === 'academic95') {
    return getAcademicPoints(
      category === 'academic95' ? 95 : category === 'academic90' ? 90 : 85
    );
  }
  if (category === 'attendance') return POINT_RULES.attendance;
  if (category === 'newYuvak') return POINT_RULES.newYuvak;
  if (category === 'whiteShirt') return POINT_RULES.whiteShirt;
  if (category === 'discipline') return POINT_RULES.discipline;
  if (academicPercentage !== undefined) {
    return getAcademicPoints(academicPercentage);
  }
  return 0;
}

export const CATEGORY_LABELS: Record<PointCategory, string> = {
  attendance: 'Attendance (+50)',
  newYuvak: 'Bring New Yuvak (+100)',
  whiteShirt: 'White Shirt/T-Shirt (+50)',
  discipline: 'Discipline (+100)',
  academic85: 'Academic 85%+ (+200)',
  academic90: 'Academic 90%+ (+250)',
  academic95: 'Academic 95%+ (+369)',
  manual: 'Custom Points',
};
