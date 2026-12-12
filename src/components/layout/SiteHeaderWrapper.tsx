import { getCurrentUser } from "@/lib/permissions/auth";
import { SiteHeader } from "@/components/layout/SiteHeader";

export async function SiteHeaderWrapper() {
  const user = await getCurrentUser();
  return (
    <SiteHeader
      user={user ? { name: user.name, role: user.role } : null}
    />
  );
}
