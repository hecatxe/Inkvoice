"use client";

import { signOut } from "next-auth/react";
import { LogOut } from "lucide-react";

export default function SignOutButton(): React.ReactElement {
  return (
    <button
      onClick={() => signOut({ callbackUrl: "/login" })}
      className="flex items-center gap-3 px-3 py-2 rounded-lg text-sm text-zinc-600 hover:bg-red-50 hover:text-red-600 transition-colors w-full"
    >
      <LogOut className="w-4 h-4" />
      <span>Cerrar sesión</span>
    </button>
  );
}