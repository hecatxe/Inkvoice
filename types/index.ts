import { Client, Invoice, InvoiceItem, InvoiceStatus, Service, DeliveryNote, DeliveryNoteItem, DeliveryNoteStatus } from "@prisma/client";

export type InvoiceWithItems = Invoice & {
  items: InvoiceItem[];
  client: Client;
};

export type InvoiceWithClient = Invoice & {
  client: Client;
};

export type InvoiceItemForm = {
  id?: string;
  description: string;
  quantity: number;
  unitPrice: number;
  total: number;
};

export type InvoiceForm = {
  clientId: string;
  issueDate: string;
  dueDate: string;
  taxRate: number;
  notes?: string;
  items: InvoiceItemForm[];
};

export type DashboardStats = {
  totalRevenue: number;
  monthRevenue: number;
  pendingAmount: number;
  overdueAmount: number;
  totalInvoices: number;
  paidInvoices: number;
  pendingInvoices: number;
  overdueInvoices: number;
};

export type MonthlyData = {
  month: string;
  revenue: number;
  invoices: number;
};

export type ApiResponse<T> = {
  data?: T;
  error?: string;
};


export type DeliveryNoteWithItems = DeliveryNote & {
  items: DeliveryNoteItem[];
  client: Client;
};

export type DeliveryNoteWithClient = DeliveryNote & {
  client: Client;
};

export type DeliveryNoteItemForm = {
  id?: string;
  description: string;
  quantity: number;
  unitPrice: number;
  total: number;
};

export type DeliveryNoteForm = {
  clientId: string;
  issueDate: string;
  deliveryDate?: string;
  taxRate: number;
  notes?: string;
  items: DeliveryNoteItemForm[];
};

export { DeliveryNoteStatus };

export { InvoiceStatus, type Service, type Client };