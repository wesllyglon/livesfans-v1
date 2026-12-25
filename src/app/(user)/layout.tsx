import Link from "next/link";
import { redirect } from "next/navigation";
import { User, Library, History, Settings, Bell } from "lucide-react";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { getCurrentUserSession } from "@/lib/permissions/rbac";

const userNav = [
  { href: "/minha-conta", label: "Minha Conta", icon: User },
  { href: "/minhas-lives", label: "Minhas Lives", icon: Library },
  { href: "/historico", label: "Histórico", icon: History },
  { href: "/notificacoes", label: "Notificações", icon: Bell },
  { href: "/configuracoes", label: "Configurações & Segurança", icon: Settings },
];

export default async function UserAreaLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const user = await getCurrentUserSession().catch(() => null);
  if (!user) {
    redirect("/login");
  }

  return (
    <div className="flex min-h-screen flex-col bg-[#F8F7FC]">
      <Header isAuthenticated userName={user.name ?? null} />
      <div className="mx-auto flex w-full max-w-[1600px] flex-1 flex-col gap-6 px-4 py-8 sm:px-6 lg:flex-row lg:px-8">
        <aside className="w-full shrink-0 lg:w-64">
          <nav
            aria-label="Menu da conta"
            className="space-y-1 rounded-2xl border border-[#EAE7F1] bg-white p-3"
          >
            {userNav.map((item) => {
              const Icon = item.icon;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className="flex items-center gap-2.5 rounded-xl px-3.5 py-2.5 text-sm font-medium text-[#777386] transition-colors hover:bg-[#EDE9FE]/60 hover:text-[#6D28D9]"
                >
                  <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>{item.label}</span>
                </Link>
              );
            })}
          </nav>
        </aside>
        <main className="min-w-0 flex-1">{children}</main>
      </div>
      <Footer />
    </div>
  );
}
