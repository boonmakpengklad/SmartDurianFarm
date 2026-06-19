// ─── Utility helpers ────────────────────────────────────────────────────────

export function formatDate(dateStr: string): string {
  if (!dateStr) return '—';
  const date = new Date(dateStr);
  return date.toLocaleDateString('th-TH', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
}

export function formatDateInput(dateStr: string): string {
  if (!dateStr) return '';
  return dateStr.split('T')[0];
}

export function formatNumber(n: number, decimals = 2): string {
  return n.toLocaleString('th-TH', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  });
}

export function formatCurrency(n: number): string {
  return n.toLocaleString('th-TH', {
    style: 'currency',
    currency: 'THB',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  });
}

export function calculateAge(plantingDateStr: string): string {
  if (!plantingDateStr) return '—';
  const planting = new Date(plantingDateStr);
  const now = new Date();
  const diffMs = now.getTime() - planting.getTime();
  const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));
  const years = Math.floor(diffDays / 365);
  const months = Math.floor((diffDays % 365) / 30);
  if (years === 0) return `${months} เดือน`;
  if (months === 0) return `${years} ปี`;
  return `${years} ปี ${months} เดือน`;
}

export function todayISO(): string {
  return new Date().toISOString().split('T')[0];
}

export function getCategoryLabel(cat: string): string {
  const map: Record<string, string> = {
    labor: 'ค่าแรง',
    fertilizer: 'ปุ๋ย',
    chemical: 'สารเคมี',
    fuel: 'น้ำมัน',
    other: 'อื่นๆ',
  };
  return map[cat] ?? cat;
}

export function getGradeColor(grade: string): string {
  if (grade === 'A') return 'var(--green)';
  if (grade === 'B') return 'var(--accent)';
  return 'var(--danger)';
}
