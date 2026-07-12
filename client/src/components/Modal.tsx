// client/src/components/org/Modal.tsx
import type { ReactNode } from 'react';
import { X } from 'lucide-react';

interface ModalProps {
  open: boolean;
  onClose: () => void;
  title: string;
  description?: string;
  wide?: boolean;
  children: ReactNode;
}

export function Modal({ open, onClose, title, description, wide, children }: ModalProps) {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-neutral-950/40">
      <div className={`bg-white rounded-2xl shadow-xl w-full ${wide ? 'max-w-xl' : 'max-w-md'} max-h-[90vh] overflow-y-auto`}>
        <div className="flex items-start justify-between gap-4 p-6 pb-4">
          <div>
            <h3 className="font-semibold text-lg leading-7">{title}</h3>
            {description && <p className="text-neutral-500 text-sm leading-5 mt-1">{description}</p>}
          </div>
          <button onClick={onClose} className="text-neutral-400 mt-1" aria-label="Close">
            <X className="size-5" />
          </button>
        </div>
        <div className="px-6 pb-6">{children}</div>
      </div>
    </div>
  );
}

// Shared field + input styling so every tab's form looks identical without
// re-declaring these class strings in each file.
export function Field({ label, hint, children }: { label: string; hint?: string; children: ReactNode }) {
  return (
    <label className="block space-y-1.5">
      <span className="font-medium text-sm leading-5">{label}</span>
      {children}
      {hint && <span className="block text-neutral-500 text-xs leading-4">{hint}</span>}
    </label>
  );
}

export const inputCls =
  'outline-none ring-0 rounded-xl bg-white text-sm leading-5 border-neutral-200 border-1 border-solid px-3 h-10 w-full';
export const selectCls = inputCls + ' appearance-none pr-8';