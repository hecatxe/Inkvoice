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
  Menu,
  X,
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
    <div className="font-sans flex h-screen bg-zinc-50">
      <input id="menu-toggle" type="checkbox" className="hidden peer" />
      <div className="md:hidden fixed top-0 left-0 right-0 h-14 bg-white border-b border-zinc-200 flex items-center justify-between px-4 z-40">
        <h1 className="font-bold">Inkvoice</h1>

        <label htmlFor="menu-toggle" className="cursor-pointer">
          <Menu className="w-6 h-6" />
        </label>
      </div>

      <label
        htmlFor="menu-toggle"
        className="fixed inset-0 bg-black/40 z-30 opacity-0 pointer-events-none peer-checked:opacity-100 peer-checked:pointer-events-auto md:hidden"
      />

      <aside
        className="
          fixed md:static top-0 left-0 z-40 h-full w-64 bg-white border-r border-zinc-200 flex flex-col
          transform -translate-x-full peer-checked:translate-x-0
          transition-transform duration-300
          md:translate-x-0
        "
      >
        <div className="p-6 border-b border-zinc-200 flex justify-between items-center">
          <div>
            <h1 className="text-xl font-bold text-zinc-900">Inkvoice</h1>
            <p className="text-xs text-zinc-500 mt-0.5">{session.user.email}</p>
          </div>

          <label htmlFor="menu-toggle" className="md:hidden cursor-pointer">
            <X className="w-5 h-5" />
          </label>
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

      <main className="flex-1 overflow-auto w-full">
        <div className="p-4 md:p-8 pt-16 md:pt-8">{children}</div>
      </main>
    </div>
  );
}
