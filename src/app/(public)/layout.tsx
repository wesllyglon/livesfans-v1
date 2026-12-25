import type { ReactNode } from "react";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { AgeGateModal } from "@/components/layout/AgeGateModal";
import { getCurrentUserSession } from "@/lib/permissions/rbac";

export default async function PublicLayout({
  children,
}: {
  children: ReactNode;
}) {
  const user = await getCurrentUserSession().catch(() => null);

  return (
    <div className="flex min-h-screen flex-col bg-[#FFFFFF]">
      <AgeGateModal />
      <Header
        isAuthenticated={Boolean(user)}
        userName={user?.name ?? null}
      />
      <main className="flex-1">{children}</main>
      <Footer />
    </div>
  );
}
