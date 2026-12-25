import Link from "next/link";
import { redirect } from "next/navigation";
import {
  LayoutDashboard,
  Radio,
  Tags,
  Users,
  CreditCard,
  Megaphone,
  Palette,
  Shield,
  MessageSquare,
  FileBarChart,
  Settings,
  SearchCode,
} from "lucide-react";
import { Logo } from "@/components/ui/Logo";
import { getCurrentUserSession } from "@/lib/permissions/rbac";

const adminNav = [
  { href: "/admin/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/admin/lives", label: "Lives", icon: Radio },
  { href: "/admin/categorias", label: "Categorias", icon: Tags },
  { href: "/admin/usuarios", label: "Usuários", icon: Users },
  { href: "/admin/assinaturas", label: "Assinaturas", icon: CreditCard },
  { href: "/admin/pagamentos", label: "Pagamentos", icon: CreditCard },
  { href: "/admin/chat", label: "Chat", icon: MessageSquare },
  { href: "/admin/anuncios", label: "Anúncios & Banners", icon: Megaphone },
  { href: "/admin/aparencia", label: "Construtor Visual", icon: Palette },
  { href: "/admin/seo", label: "SEO Intelligence", icon: SearchCode },
  { href: "/admin/seguranca", label: "LivesFans Shield", icon: Shield },
  { href: "/admin/relatorios", label: "Relatórios", icon: FileBarChart },
  { href: "/admin/configuracoes", label: "Configurações", icon: Settings },
];

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const user = await getCurrentUserSession().catch(() => null);
  if (!user || !user.adminRole) {
    redirect("/login");
  }

  return (
    <div className="flex min-h-screen bg-[#F8F7FC]">
      <aside className="hidden w-64 shrink-0 border-r border-[#EAE7F1] bg-white p-5 lg:block">
        <div className="mb-8">
          <Logo href="/admin/dashboard" size="sm" />
          <p className="mt-2 text-xs font-semibold uppercase tracking-wider text-[#8B5CF6]">
            Painel Master • {user.adminRole}
          </p>
        </div>

        <nav aria-label="Menu administrativo" className="space-y-1">
          {adminNav.map((item) => {
            const Icon = item.icon;
            return (
              <Link
                key={item.href}
                href={item.href}
                className="flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm font-medium text-[#777386] transition-colors hover:bg-[#EDE9FE]/60 hover:text-[#6D28D9]"
              >
                <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="flex h-16 items-center justify-between border-b border-[#EAE7F1] bg-white px-6">
          <span className="font-[family-name:var(--font-poppins)] text-sm font-semibold text-[#171421]">
            Administração LivesFans
          </span>
          <Link
            href="/"
            className="text-sm font-medium text-[#8B5CF6] hover:text-[#6D28D9]"
          >
            Ver plataforma pública →
          </Link>
        </header>
        <main className="flex-1 p-6">{children}</main>
      </div>
    </div>
  );
}
