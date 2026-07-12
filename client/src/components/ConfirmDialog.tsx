// client/src/components/org/ConfirmDialog.tsx
import { AlertTriangle, Loader2 } from 'lucide-react';

interface ConfirmDialogProps {
  open: boolean;
  onClose: () => void;
  onConfirm: () => void;
  title: string;
  description: string;
  confirmLabel: string;
  danger?: boolean;
  pending?: boolean;
}

export function ConfirmDialog({
  open,
  onClose,
  onConfirm,
  title,
  description,
  confirmLabel,
  danger,
  pending,
}: ConfirmDialogProps) {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-neutral-950/40">
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-md p-6">
        <div className="flex items-start gap-3">
          <div
            className={`size-10 shrink-0 rounded-xl flex items-center justify-center ${
              danger ? 'bg-rose-50 text-[#e7000b]' : 'bg-neutral-100 text-neutral-900'
            }`}
          >
            <AlertTriangle className="size-5" />
          </div>
          <div className="space-y-1">
            <h3 className="font-semibold text-lg leading-7">{title}</h3>
            <p className="text-neutral-500 text-sm leading-5">{description}</p>
          </div>
        </div>
        <div className="flex justify-end gap-2 mt-6">
          <button
            onClick={onClose}
            disabled={pending}
            className="inline-flex font-medium rounded-xl bg-white text-neutral-950 text-sm leading-5 border-neutral-200 border-1 border-solid px-4 py-2 items-center gap-2 disabled:opacity-50"
          >
            Cancel
          </button>
          <button
            onClick={onConfirm}
            disabled={pending}
            className={`inline-flex font-medium rounded-xl text-sm leading-5 px-4 py-2 items-center gap-2 disabled:opacity-70 ${
              danger ? 'bg-[#e7000b] text-white' : 'bg-neutral-900 text-neutral-50'
            }`}
          >
            {pending && <Loader2 className="size-4 animate-spin" />}
            {pending ? 'Working…' : confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}