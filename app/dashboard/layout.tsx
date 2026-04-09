"use client";

import { useState } from "react";
import { useSession } from "next-auth/react";
import { redirect } from "next/navigation";
import { Menu } from "lucide-react";
import Sidebar from "@/components/layout/sidebar";
import { cn } from "@/utils";

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { data: session, status } = useSession();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  if (status === "loading") {
    return (
      <div className="flex h-screen items-center justify-center bg-zinc-50">
        <div className="w-6 h-6 border-2 border-indigo-600 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (!session) {
    redirect("/login");
  }

  return (
    <div className="flex h-screen bg-zinc-50">
      {sidebarOpen && (
        <div
          className="fixed inset-0 bg-black/40 z-30 md:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}
      <aside className="hidden md:flex flex-col w-64 bg-white border-r border-zinc-100 shrink-0">
        <Sidebar email={session.user.email ?? ""} />
      </aside>

      <aside className={cn(
        "fixed top-0 left-0 z-40 h-full w-64 bg-white border-r border-zinc-100 flex flex-col md:hidden",
        "transform transition-transform duration-300",
        sidebarOpen ? "translate-x-0" : "-translate-x-full"
      )}>
        <Sidebar
          email={session.user.email ?? ""}
          onClose={() => setSidebarOpen(false)}
        />
      </aside>


      <div className="flex flex-col flex-1 min-w-0">
        {/* Header móvil */}
        <header className="md:hidden flex items-center justify-between px-4 h-14 bg-white border-b border-zinc-100 shrink-0">
          <button
            onClick={() => setSidebarOpen(true)}
            className="p-2 rounded-lg text-zinc-500 hover:text-zinc-900 hover:bg-zinc-100 transition-colors"
          >
            <Menu className="w-5 h-5" />
          </button>
          <span className="font-logo font-bold text-zinc-900">Inkvoice</span>
          <div className="w-9" />
        </header>

        <main className="flex-1 overflow-auto">
          <div className="p-4 md:p-8">
            {children}
          </div>
        </main>
      </div>
    </div>
  );
}