import { getServerSession } from "next-auth";
import { redirect } from "next/navigation";
import { authOptions } from "@/lib/auth";
import {
  LayoutDashboard,
  FileText,
  Users,
  Briefcase,
  Settings,
  ClipboardList,
} from "lucide-react";
import SignOutButton from "@/components/signout";

interface NavItemProps {
  href: string;
  icon: React.ReactElement;
  label: string;
}

function NavItem({ href, icon, label }: NavItemProps): React.ReactElement {
  return (
    <a
      href={href}
      className="flex items-center gap-3 px-3 py-2 rounded-lg text-sm text-zinc-600 hover:bg-zinc-50 hover:text-zinc-900 transition-colors"
    >
      {icon}
      <span>{label}</span>
    </a>
  );
}

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await getServerSession(authOptions);

  if (!session) {
    redirect("/login");
  }

  return (
    <div className="flex h-screen bg-zinc-50">
      <aside className="w-64 bg-white border-r border-zinc-200 flex flex-col">
        <div className="p-6 border-b border-zinc-200">
          <h1 className="text-xl font-bold text-zinc-900">Inkvoice</h1>
          <p className="text-xs text-zinc-500 mt-0.5">{session.user.email}</p>
        </div>

        <nav className="flex-1 p-4 space-y-1">
          <NavItem
            href="/dashboard"
            icon={<LayoutDashboard className="w-4 h-4" />}
            label="Dashboard"
          />
          <NavItem
            href="/dashboard/invoices"
            icon={<FileText className="w-4 h-4" />}
            label="Facturas"
          />
          <NavItem
            href="/dashboard/delivery-notes"
            icon={<ClipboardList className="w-4 h-4" />}
            label="Albaranes"
          />
          <NavItem
            href="/dashboard/clients"
            icon={<Users className="w-4 h-4" />}
            label="Clientes"
          />
          <NavItem
            href="/dashboard/services"
            icon={<Briefcase className="w-4 h-4" />}
            label="Servicios"
          />
        </nav>

        <div className="p-4 border-t border-zinc-200 space-y-1">
          <NavItem
            href="/dashboard/settings"
            icon={<Settings className="w-4 h-4" />}
            label="Ajustes"
          />
          <SignOutButton />
        </div>
      </aside>

      <main className="flex-1 overflow-auto">
        <div className="p-8">{children}</div>
      </main>
    </div>
  );
}
