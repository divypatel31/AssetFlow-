import type { ReactNode } from 'react';
import { ShieldAlert } from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';

export function RequireAdmin({ children }: { children: ReactNode }) {
  const { user } = useAuth();

  if (!user || user.role !== 'ADMIN') {
    return (
      <div className="bg-white text-neutral-950 w-full min-h-screen flex items-center justify-center p-8">
        <div className="max-w-md w-full text-center space-y-4">
          <div className="size-12 rounded-2xl bg-rose-50 text-[#e7000b] flex items-center justify-center mx-auto">
            <ShieldAlert className="size-6" />
          </div>
          <h1 className="font-semibold text-xl leading-7">Not authorized</h1>
          <p className="text-neutral-500 text-sm leading-5">
            Organization Setup is restricted to administrators.
          </p>
        </div>
      </div>
    );
  }

  return <>{children}</>;
}
