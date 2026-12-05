const GRADE_INFO: Record<string, { label: string; meaning: string; background: string }> = {
  A: { label: 'A', meaning: 'Like new', background: 'var(--grade-a)' },
  B: { label: 'B', meaning: 'Light wear', background: 'var(--grade-b)' },
  C: { label: 'C', meaning: 'Visible wear', background: 'var(--grade-c)' },
  Parts: { label: 'Parts', meaning: 'For parts', background: 'var(--grade-parts)' },
};

export function gradeInfo(grade: string) {
  return GRADE_INFO[grade] ?? { label: grade, meaning: '', background: 'var(--grade-c)' };
}

export default function GradeBadge({ grade }: { grade: string }) {
  const info = gradeInfo(grade);
  return (
    <span className="grade-badge" style={{ background: info.background }} data-testid="grade-badge">
      {info.label}
    </span>
  );
}
