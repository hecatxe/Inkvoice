"use client";

import { usePathname } from "next/navigation";
import Link from "next/link";
import {
  LayoutDashboard,
  FileText,
  Users,
  Briefcase,
  Settings,
  ClipboardList,
} from "lucide-react";
import SignOutButton from "@/components/ui/signout";
import { cn } from "@/utils";

const NAV_ITEMS = [
  { href: "/dashboard", icon: LayoutDashboard, label: "Dashboard", exact: true },
  { href: "/dashboard/invoices", icon: FileText, label: "Facturas", exact: false },
  { href: "/dashboard/delivery-notes", icon: ClipboardList, label: "Albaranes", exact: false },
  { href: "/dashboard/clients", icon: Users, label: "Clientes", exact: false },
  { href: "/dashboard/services", icon: Briefcase, label: "Servicios", exact: false },
];

interface Props {
  email: string;
  onClose?: () => void;
}

export default function Sidebar({ email, onClose }: Props) {
  const pathname = usePathname();

  function isActive(href: string, exact: boolean) {
    if (exact) return pathname === href;
    return pathname.startsWith(href);
  }

  return (
    <div className="flex flex-col h-full">
      <div className="px-6 py-5 border-b border-zinc-100">
        <div className="flex items-center justify-between">
          <Link href="/dashboard" className="flex items-center gap-2">
            <div className="w-7 h-7 bg-indigo-600 rounded-lg flex items-center justify-center">
              <span className="font-logo text-white text-xs font-bold">I</span>
            </div>
            <span className="font-logo text-2xl font-bold text-zinc-900 tracking-tight">
              Inkvoice
            </span>
          </Link>
          {onClose && (
            <button
              onClick={onClose}
              className="md:hidden p-1 rounded-lg text-zinc-400 hover:text-zinc-600 hover:bg-zinc-100 transition-colors"
            >
              ✕
            </button>
          )}
        </div>
        <p className="text-xs text-zinc-400 mt-2 truncate">{email}</p>
      </div>

      <nav className="flex-1 px-3 py-4 space-y-0.5">
        {NAV_ITEMS.map((item) => {
          const active = isActive(item.href, item.exact);
          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={onClose}
              className={cn(
                "flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all",
                active
                  ? "bg-indigo-50 text-indigo-700"
                  : "text-zinc-500 hover:bg-zinc-100 hover:text-zinc-900"
              )}
            >
              <item.icon
                className={cn(
                  "w-4 h-4 shrink-0",
                  active ? "text-indigo-600" : "text-zinc-400"
                )}
              />
              {item.label}
              {active && (
                <div className="ml-auto w-1.5 h-1.5 rounded-full bg-indigo-600" />
              )}
            </Link>
          );
        })}
      </nav>

      <div className="px-3 py-4 border-t border-zinc-100 space-y-0.5">
        <Link
          href="/dashboard/settings"
          onClick={onClose}
          className={cn(
            "flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all",
            pathname === "/dashboard/settings"
              ? "bg-indigo-50 text-indigo-700"
              : "text-zinc-500 hover:bg-zinc-100 hover:text-zinc-900"
          )}
        >
          <Settings className={cn(
            "w-4 h-4 shrink-0",
            pathname === "/dashboard/settings" ? "text-indigo-600" : "text-zinc-400"
          )} />
          Ajustes
          {pathname === "/dashboard/settings" && (
            <div className="ml-auto w-1.5 h-1.5 rounded-full bg-indigo-600" />
          )}
        </Link>
        <SignOutButton />
      </div>
    </div>
  );
}