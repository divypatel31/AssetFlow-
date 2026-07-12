// client/src/components/org/TableParts.tsx
import type { ComponentType } from 'react';
import { Plus } from 'lucide-react';

export function StatusBadge({ isActive }: { isActive: boolean }) {
  return (
    <span
      className={`inline-flex font-medium rounded-full text-xs leading-4 px-2.5 py-1 ${
        isActive ? 'bg-emerald-50 text-emerald-700' : 'bg-rose-50 text-rose-700'
      }`}
    >
      {isActive ? 'Active' : 'Inactive'}
    </span>
  );
}

export function TableSkeleton({ cols }: { cols: string }) {
  const colCount = cols.split(' ').length;
  return (
    <div className="divide-y divide-border">
      {[0, 1, 2].map((r) => (
        <div key={r} className="grid px-5 py-4 gap-4" style={{ gridTemplateColumns: cols }}>
          {Array.from({ length: colCount }).map((_, i) => (
            <div key={i} className="h-4 rounded bg-neutral-100 animate-pulse" style={{ width: `${60 + ((i * 13) % 30)}%` }} />
          ))}
        </div>
      ))}
    </div>
  );
}

interface EmptyStateProps {
  icon: ComponentType<{ className?: string }>;
  title: string;
  hint: string;
  actionLabel?: string;
  onAction?: () => void;
}

export function EmptyState({ icon: Icon, title, hint, actionLabel, onAction }: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center justify-center text-center gap-3 py-14 px-6">
      <div className="size-11 rounded-2xl bg-neutral-100 text-neutral-500 flex items-center justify-center">
        <Icon className="size-5" />
      </div>
      <div className="space-y-1">
        <div className="font-medium">{title}</div>
        <p className="text-neutral-500 text-sm leading-5 max-w-sm">{hint}</p>
      </div>
      {actionLabel && onAction && (
        <button
          onClick={onAction}
          className="inline-flex shadow-sm font-medium rounded-xl bg-neutral-900 text-neutral-50 text-sm leading-5 px-4 py-2 items-center gap-2 mt-1"
        >
          <Plus className="size-4" />
          {actionLabel}
        </button>
      )}
    </div>
  );
}