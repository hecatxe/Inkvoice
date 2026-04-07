"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { FileText, Loader2 } from "lucide-react";

interface Props {
  deliveryNoteId: string;
}

export default function ConvertToInvoiceButton({ deliveryNoteId }: Props) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleConvert() {
    const confirmed = window.confirm(
      "¿Quieres convertir este albarán en factura? Esta acción no se puede deshacer."
    );
    if (!confirmed) return;

    setLoading(true);
    setError("");

    const res = await fetch(`/api/delivery-notes/${deliveryNoteId}/convert`, {
      method: "POST",
    });

    const data = await res.json();

    if (!res.ok) {
      setError(data.error || "Error al convertir el albarán");
      setLoading(false);
      return;
    }

    router.push("/dashboard/invoices");
    router.refresh();
  }

  return (
    <div className="flex flex-col gap-1">
      <button
        onClick={handleConvert}
        disabled={loading}
        className="flex items-center gap-2 bg-violet-600 text-white px-3 py-1.5 rounded-lg text-xs font-medium hover:bg-violet-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
      >
        {loading ? (
          <Loader2 className="w-3 h-3 animate-spin" />
        ) : (
          <FileText className="w-3 h-3" />
        )}
        {loading ? "Convirtiendo..." : "Convertir en factura"}
      </button>
      {error && <p className="text-xs text-red-600">{error}</p>}
    </div>
  );
}