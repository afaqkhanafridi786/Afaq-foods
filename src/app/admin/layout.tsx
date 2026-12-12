import { Suspense } from "react";
import { requireAdmin } from "@/lib/permissions/auth";
import { AdminShell } from "@/components/admin/AdminShell";
import { LoadingState } from "@/components/ui/States";
import { PageContainer } from "@/components/ui/PageContainer";

async function AdminGuard({ children }: { children: React.ReactNode }) {
  await requireAdmin();
  return <AdminShell>{children}</AdminShell>;
}

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <Suspense
      fallback={
        <PageContainer className="py-12">
          <LoadingState message="Verifying admin access..." />
        </PageContainer>
      }
    >
      <AdminGuard>{children}</AdminGuard>
    </Suspense>
  );
}
