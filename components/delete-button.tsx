"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Trash2, Loader2 } from "lucide-react";

interface Props {
  endpoint: string;
  onSuccess?: string;
  label?: string;
}

export default function DeleteButton({ endpoint, onSuccess, label }: Props) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  async function handleDelete() {
    const confirmed = window.confirm(
      "¿Estás segura de que quieres eliminar este elemento? Esta acción no se puede deshacer."
    );
    if (!confirmed) return;

    setLoading(true);

    const res = await fetch(endpoint, { method: "DELETE" });

    if (res.ok) {
      router.push(onSuccess ?? "/dashboard");
      router.refresh();
    } else {
      const data = await res.json();
      alert(data.error || "Error al eliminar");
      setLoading(false);
    }
  }

  return (
    <button
      onClick={handleDelete}
      disabled={loading}
      className="flex items-center gap-1.5 text-xs text-red-500 hover:text-red-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
    >
      {loading ? (
        <Loader2 className="w-3 h-3 animate-spin" />
      ) : (
        <Trash2 className="w-3 h-3" />
      )}
      {label ?? "Eliminar"}
    </button>
  );
}