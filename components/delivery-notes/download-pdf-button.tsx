"use client";

import { useState } from "react";
import { Download, Loader2 } from "lucide-react";

interface Props {
  deliveryNoteId: string;
  deliveryNoteNumber: string;
}

export default function DownloadDeliveryNotePDFButton({
  deliveryNoteId,
  deliveryNoteNumber,
}: Props) {
  const [loading, setLoading] = useState(false);

  async function handleDownload() {
    setLoading(true);
    try {
      const res = await fetch(`/api/delivery-notes/${deliveryNoteId}/pdf`);
      if (!res.ok) throw new Error("Error generando PDF");

      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `${deliveryNoteNumber}.pdf`;
      a.click();
      URL.revokeObjectURL(url);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  }

  return (
    <button
      onClick={handleDownload}
      disabled={loading}
      className="flex items-center gap-2 bg-zinc-900 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-zinc-700 transition-colors disabled:opacity-50"
    >
      {loading ? (
        <Loader2 className="w-3 h-3 animate-spin" />
      ) : (
        <Download className="w-3 h-3" />
      )}
      {loading ? "Generando..." : "Descargar PDF"}
    </button>
  );
}