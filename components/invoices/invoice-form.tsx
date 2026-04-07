"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Client, Service, Invoice, InvoiceItem } from "@prisma/client";
import { Plus, Trash2, ChevronDown } from "lucide-react";
import { TAX_RATES, DUE_DAYS_OPTIONS } from "@/constants";
import {
  formatCurrency,
  addDays,
  formatDateInput,
  calculateItemTotal,
} from "@/utils";
import type { InvoiceItemForm } from "@/types";

interface Props {
  clients: Client[];
  services: Service[];
  invoice?: Invoice & { items: InvoiceItem[] };
}

const emptyItem = (): InvoiceItemForm => ({
  description: "",
  quantity: 1,
  unitPrice: 0,
  total: 0,
});

export default function InvoiceForm({ clients, services, invoice }: Props) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const today = new Date();
  const [clientId, setClientId] = useState(invoice?.clientId ?? "");
  const [issueDate, setIssueDate] = useState(
    invoice ? formatDateInput(invoice.issueDate) : formatDateInput(today),
  );
  const [dueDate, setDueDate] = useState(
    invoice
      ? formatDateInput(invoice.dueDate)
      : formatDateInput(addDays(today, 30)),
  );
  const [taxRate, setTaxRate] = useState(invoice?.taxRate ?? 21);
  const [notes, setNotes] = useState(invoice?.notes ?? "");
  const [items, setItems] = useState<InvoiceItemForm[]>(
    invoice?.items.map((item) => ({
      id: item.id,
      description: item.description,
      quantity: item.quantity,
      unitPrice: item.unitPrice,
      total: item.total,
    })) ?? [emptyItem()],
  );
  const subtotal = items.reduce((sum, item) => sum + item.total, 0);
  const taxAmount = subtotal * (taxRate / 100);
  const total = subtotal + taxAmount;
  const isEditing = !!invoice;

  function updateItem(
    index: number,
    field: keyof InvoiceItemForm,
    value: string | number,
  ) {
    setItems((prev) => {
      const updated = [...prev];
      updated[index] = { ...updated[index], [field]: value };

      if (field === "quantity" || field === "unitPrice") {
        updated[index].total = calculateItemTotal(
          Number(updated[index].quantity),
          Number(updated[index].unitPrice),
        );
      }

      return updated;
    });
  }

  function addItem() {
    setItems((prev) => [...prev, emptyItem()]);
  }

  function removeItem(index: number) {
    if (items.length === 1) return;
    setItems((prev) => prev.filter((_, i) => i !== index));
  }

  function applyService(index: number, serviceId: string) {
    const service = services.find((s) => s.id === serviceId);
    if (!service) return;
    setItems((prev) => {
      const updated = [...prev];
      updated[index] = {
        ...updated[index],
        description: service.name,
        unitPrice: service.unitPrice,
        total: calculateItemTotal(updated[index].quantity, service.unitPrice),
      };
      return updated;
    });
  }

  function handleDueDays(days: number) {
    setDueDate(formatDateInput(addDays(new Date(issueDate), days)));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError("");

    if (!clientId) {
      setError("Selecciona un cliente");
      setLoading(false);
      return;
    }

    if (items.some((item) => !item.description)) {
      setError("Todos los conceptos deben tener descripción");
      setLoading(false);
      return;
    }

    const url = isEditing ? `/api/invoices/${invoice.id}` : "/api/invoices";

    const method = isEditing ? "PUT" : "POST";

    const res = await fetch(url, {
      method,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        clientId,
        issueDate,
        dueDate,
        taxRate,
        notes,
        items,
      }),
    });

    const data = await res.json();

    if (!res.ok) {
      setError(data.error || "Error al crear la factura");
      setLoading(false);
      return;
    }

    router.push("/dashboard/invoices");
    router.refresh();
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="bg-white rounded-xl border border-zinc-200 p-6">
        <h2 className="font-semibold text-zinc-900 mb-4">Datos generales</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="md:col-span-2">
            <label className="block text-sm font-medium text-zinc-700 mb-1">
              Cliente <span className="text-red-500">*</span>
            </label>
            <div className="relative">
              <select
                value={clientId}
                onChange={(e) => setClientId(e.target.value)}
                className="w-full px-3 py-2 border border-zinc-200 rounded-lg text-sm appearance-none focus:outline-none focus:ring-2 focus:ring-zinc-900 bg-white"
              >
                <option value="">Selecciona un cliente</option>
                {clients.map((client) => (
                  <option key={client.id} value={client.id}>
                    {client.name}
                  </option>
                ))}
              </select>
              <ChevronDown className="absolute right-3 top-2.5 w-4 h-4 text-zinc-400 pointer-events-none" />
            </div>
            {clients.length === 0 && (
              <p className="text-xs text-amber-600 mt-1">
                No tienes clientes.{" "}
                <a href="/dashboard/clients" className="underline">
                  Crea uno primero
                </a>
                .
              </p>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium text-zinc-700 mb-1">
              Fecha de emisión
            </label>
            <input
              type="date"
              value={issueDate}
              onChange={(e) => setIssueDate(e.target.value)}
              className="w-full px-3 py-2 border border-zinc-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-zinc-900"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-zinc-700 mb-1">
              Fecha de vencimiento
            </label>
            <div className="flex gap-2">
              <input
                type="date"
                value={dueDate}
                onChange={(e) => setDueDate(e.target.value)}
                className="flex-1 px-3 py-2 border border-zinc-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-zinc-900"
              />
              <div className="relative">
                <select
                  onChange={(e) => handleDueDays(Number(e.target.value))}
                  className="h-full px-3 py-2 border border-zinc-200 rounded-lg text-sm appearance-none focus:outline-none focus:ring-2 focus:ring-zinc-900 bg-white pr-7"
                >
                  {DUE_DAYS_OPTIONS.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                </select>
                <ChevronDown className="absolute right-2 top-2.5 w-3 h-3 text-zinc-400 pointer-events-none" />
              </div>
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-zinc-700 mb-1">
              IVA
            </label>
            <div className="relative">
              <select
                value={taxRate}
                onChange={(e) => setTaxRate(Number(e.target.value))}
                className="w-full px-3 py-2 border border-zinc-200 rounded-lg text-sm appearance-none focus:outline-none focus:ring-2 focus:ring-zinc-900 bg-white"
              >
                {TAX_RATES.map((rate) => (
                  <option key={rate.value} value={rate.value}>
                    {rate.label}
                  </option>
                ))}
              </select>
              <ChevronDown className="absolute right-3 top-2.5 w-4 h-4 text-zinc-400 pointer-events-none" />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-zinc-700 mb-1">
              Notas (opcional)
            </label>
            <input
              type="text"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Ej: Gracias por confiar en nosotros"
              className="w-full px-3 py-2 border border-zinc-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-zinc-900"
            />
          </div>
        </div>
      </div>

      <div className="bg-white rounded-xl border border-zinc-200 p-6">
        <h2 className="font-semibold text-zinc-900 mb-4">Conceptos</h2>

        <div className="space-y-3">
          {items.map((item, index) => (
            <div key={index} className="grid grid-cols-12 gap-2 items-start">
              <div className="col-span-12 md:col-span-5">
                {index === 0 && (
                  <label className="block text-xs font-medium text-zinc-500 mb-1">
                    Descripción
                  </label>
                )}
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={item.description}
                    onChange={(e) =>
                      updateItem(index, "description", e.target.value)
                    }
                    placeholder="Descripción del servicio"
                    className="flex-1 px-3 py-2 border border-zinc-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-zinc-900"
                  />
                  {services.length > 0 && (
                    <div className="relative">
                      <select
                        onChange={(e) => applyService(index, e.target.value)}
                        className="h-full px-2 py-2 border border-zinc-200 rounded-lg text-xs appearance-none focus:outline-none focus:ring-2 focus:ring-zinc-900 bg-white pr-6"
                      >
                        <option value="">Servicio</option>
                        {services.map((s) => (
                          <option key={s.id} value={s.id}>
                            {s.name}
                          </option>
                        ))}
                      </select>
                      <ChevronDown className="absolute right-1.5 top-2.5 w-3 h-3 text-zinc-400 pointer-events-none" />
                    </div>
                  )}
                </div>
              </div>

              <div className="col-span-4 md:col-span-2">
                {index === 0 && (
                  <label className="block text-xs font-medium text-zinc-500 mb-1">
                    Cantidad
                  </label>
                )}
                <input
                  type="number"
                  value={item.quantity}
                  min={0}
                  step="0.01"
                  onChange={(e) =>
                    updateItem(
                      index,
                      "quantity",
                      parseFloat(e.target.value) || 0,
                    )
                  }
                  className="w-full px-3 py-2 border border-zinc-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-zinc-900"
                />
              </div>

              <div className="col-span-4 md:col-span-2">
                {index === 0 && (
                  <label className="block text-xs font-medium text-zinc-500 mb-1">
                    Precio
                  </label>
                )}
                <input
                  type="number"
                  value={item.unitPrice}
                  min={0}
                  step="0.01"
                  onChange={(e) =>
                    updateItem(
                      index,
                      "unitPrice",
                      parseFloat(e.target.value) || 0,
                    )
                  }
                  className="w-full px-3 py-2 border border-zinc-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-zinc-900"
                />
              </div>

              <div className="col-span-3 md:col-span-2">
                {index === 0 && (
                  <label className="block text-xs font-medium text-zinc-500 mb-1">
                    Total
                  </label>
                )}
                <div className="px-3 py-2 bg-zinc-50 border border-zinc-200 rounded-lg text-sm text-zinc-700 font-medium">
                  {formatCurrency(item.total)}
                </div>
              </div>
              <div className="col-span-1">
                {index === 0 && <div className="mb-1 h-4" />}
                <button
                  type="button"
                  onClick={() => removeItem(index)}
                  disabled={items.length === 1}
                  className="p-2 text-zinc-400 hover:text-red-500 transition-colors disabled:opacity-30 disabled:cursor-not-allowed"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>

        <button
          type="button"
          onClick={addItem}
          className="mt-4 flex items-center gap-2 text-sm text-zinc-500 hover:text-zinc-900 transition-colors"
        >
          <Plus className="w-4 h-4" />
          Añadir concepto
        </button>
      </div>

      <div className="bg-white rounded-xl border border-zinc-200 p-6">
        <div className="flex flex-col items-end gap-2 text-sm">
          <div className="flex justify-between w-full max-w-xs">
            <span className="text-zinc-500">Subtotal</span>
            <span className="font-medium text-zinc-900">
              {formatCurrency(subtotal)}
            </span>
          </div>
          <div className="flex justify-between w-full max-w-xs">
            <span className="text-zinc-500">IVA ({taxRate}%)</span>
            <span className="font-medium text-zinc-900">
              {formatCurrency(taxAmount)}
            </span>
          </div>
          <div className="flex justify-between w-full max-w-xs pt-2 border-t border-zinc-200">
            <span className="font-semibold text-zinc-900">Total</span>
            <span className="font-bold text-lg text-zinc-900">
              {formatCurrency(total)}
            </span>
          </div>
        </div>
      </div>

      {error && (
        <p className="text-sm text-red-600 bg-red-50 px-4 py-3 rounded-lg">
          {error}
        </p>
      )}

      <div className="flex justify-end gap-3">
        <button
          type="button"
          onClick={() => router.back()}
          className="px-4 py-2 text-sm font-medium text-zinc-600 hover:text-zinc-900 transition-colors"
        >
          Cancelar
        </button>
        <button
          type="submit"
          disabled={loading}
          className="px-6 py-2 bg-zinc-900 text-white rounded-lg text-sm font-medium hover:bg-zinc-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {loading
            ? "Guardando..."
            : isEditing
              ? "Guardar cambios"
              : "Crear factura"}
        </button>
      </div>
    </form>
  );
}
