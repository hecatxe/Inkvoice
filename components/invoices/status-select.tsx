"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { InvoiceStatus } from "@prisma/client";
import { getStatusColor } from "@/utils";
import { INVOICE_STATUSES } from "@/constants";

interface Props {
  invoiceId: string;
  currentStatus: InvoiceStatus;
}

export default function StatusSelect({ invoiceId, currentStatus }: Props) {
  const router = useRouter();
  const [status, setStatus] = useState(currentStatus);
  const [loading, setLoading] = useState(false);

  async function handleChange(newStatus: InvoiceStatus) {
    setLoading(true);
    setStatus(newStatus);

    await fetch(`/api/invoices/${invoiceId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status: newStatus }),
    });

    router.refresh();
    setLoading(false);
  }

  return (
    <select
      value={status}
      onChange={(e) => handleChange(e.target.value as InvoiceStatus)}
      disabled={loading}
      className={`px-2 py-1 rounded-full text-xs font-medium border-0 cursor-pointer focus:outline-none focus:ring-2 focus:ring-zinc-900 ${getStatusColor(status)}`}
    >
      {INVOICE_STATUSES.map((s) => (
        <option key={s.value} value={s.value}>
          {s.label}
        </option>
      ))}
    </select>
  );
}