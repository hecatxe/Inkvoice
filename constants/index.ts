import { InvoiceStatus, DeliveryNoteStatus } from "@prisma/client";

export const NAV_ITEMS = [
  { label: "Dashboard", href: "/", icon: "LayoutDashboard" },
  { label: "Facturas", href: "/invoices", icon: "FileText" },
  { label: "Clientes", href: "/clients", icon: "Users" },
  { label: "Servicios", href: "/services", icon: "Briefcase" },
] as const;

export const INVOICE_STATUSES = [
  { value: InvoiceStatus.DRAFT, label: "Borrador" },
  { value: InvoiceStatus.SENT, label: "Enviada" },
  { value: InvoiceStatus.PAID, label: "Pagada" },
  { value: InvoiceStatus.OVERDUE, label: "Vencida" },
  { value: InvoiceStatus.CANCELLED, label: "Cancelada" },
] as const;

export const TAX_RATES = [
  { value: 0, label: "0% (Exento)" },
  { value: 4, label: "4% (Superreducido)" },
  { value: 10, label: "10% (Reducido)" },
  { value: 21, label: "21% (General)" },
] as const;

export const DUE_DAYS_OPTIONS = [
  { value: 7, label: "7 días" },
  { value: 15, label: "15 días" },
  { value: 30, label: "30 días" },
  { value: 45, label: "45 días" },
  { value: 60, label: "60 días" },
  { value: 90, label: "90 días" },
] as const;

export const SERVICE_UNITS = [
  { value: "hora", label: "hora" },
  { value: "día", label: "día" },
  { value: "proyecto", label: "proyecto" },
  { value: "mes", label: "mes" },
  { value: "unidad", label: "unidad" },
] as const;

export const CHART_COLORS = [
  "#6366f1",
  "#8b5cf6",
  "#ec4899",
  "#f59e0b",
  "#10b981",
  "#3b82f6",
  "#f97316",
] as const;

export const DELIVERY_NOTE_STATUSES = [
  { value: DeliveryNoteStatus.DRAFT, label: "Borrador" },
  { value: DeliveryNoteStatus.SENT, label: "Enviado" },
  { value: DeliveryNoteStatus.SIGNED, label: "Firmado" },
  { value: DeliveryNoteStatus.CONVERTED, label: "Convertido" },
] as const;