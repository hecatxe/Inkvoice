import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";
import { InvoiceStatus, DeliveryNoteStatus } from "@prisma/client";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatCurrency(amount: number): string {
  return new Intl.NumberFormat("es-ES", {
    style: "currency",
    currency: "EUR",
    minimumFractionDigits: 2,
  }).format(amount);
}

export function formatDate(date: Date | string): string {
  return new Intl.DateTimeFormat("es-ES", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  }).format(new Date(date));
}

export function formatDateInput(date: Date | string): string {
  return new Date(date).toISOString().split("T")[0];
}

export function addDays(date: Date, days: number): Date {
  const result = new Date(date);
  result.setDate(result.getDate() + days);
  return result;
}

export function isOverdue(dueDate: Date | string, status: InvoiceStatus): boolean {
  if (status === InvoiceStatus.PAID || status === InvoiceStatus.CANCELLED) return false;
  return new Date(dueDate) < new Date();
}

export function calculateSubtotal(items: { quantity: number; unitPrice: number }[]): number {
  return items.reduce((sum, item) => sum + item.quantity * item.unitPrice, 0);
}

export function calculateTax(subtotal: number, taxRate: number): number {
  return subtotal * (taxRate / 100);
}

export function calculateTotal(subtotal: number, taxAmount: number): number {
  return subtotal + taxAmount;
}

export function calculateItemTotal(quantity: number, unitPrice: number): number {
  return quantity * unitPrice;
}

export function generateInvoiceNumber(prefix: string, number: number): string {
  const year = new Date().getFullYear();
  const paddedNumber = String(number).padStart(3, "0");
  return `${prefix}-${year}-${paddedNumber}`;
}

export function getStatusLabel(status: InvoiceStatus): string {
  const labels: Record<InvoiceStatus, string> = {
    DRAFT: "Borrador",
    SENT: "Enviada",
    PAID: "Pagada",
    OVERDUE: "Vencida",
    CANCELLED: "Cancelada",
  };
  return labels[status];
}

export function getStatusColor(status: InvoiceStatus): string {
  const colors: Record<InvoiceStatus, string> = {
    DRAFT: "bg-zinc-100 text-zinc-600",
    SENT: "bg-blue-100 text-blue-700",
    PAID: "bg-emerald-100 text-emerald-700",
    OVERDUE: "bg-red-100 text-red-700",
    CANCELLED: "bg-zinc-100 text-zinc-400",
  };
  return colors[status];
}

export function getDeliveryNoteStatusLabel(status: DeliveryNoteStatus): string {
  const labels: Record<DeliveryNoteStatus, string> = {
    DRAFT: "Borrador",
    SENT: "Enviado",
    SIGNED: "Firmado",
    CONVERTED: "Convertido",
  };
  return labels[status];
}

export function getDeliveryNoteStatusColor(status: DeliveryNoteStatus): string {
  const colors: Record<DeliveryNoteStatus, string> = {
    DRAFT: "bg-zinc-100 text-zinc-600",
    SENT: "bg-blue-100 text-blue-700",
    SIGNED: "bg-emerald-100 text-emerald-700",
    CONVERTED: "bg-violet-100 text-violet-700",
  };
  return colors[status];
}