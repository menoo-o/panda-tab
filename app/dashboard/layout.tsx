// mukhtr/app/dashboard/layout.tsx

import { Suspense, type ReactNode } from 'react';
import { DashboardAuthShell } from '@/components/layout/dashboard-auth-shell';
import { LoadingState } from '@/components/shared/loading-state';

export default function DashboardLayout({
  children,
}: {
  children: ReactNode;
}) {
  return (
<Suspense fallback={<LoadingState message="Loading PandaTab..." fullScreen />}>
      <DashboardAuthShell>{children}</DashboardAuthShell>
    </Suspense>
  );
}