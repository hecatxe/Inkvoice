import { z } from "zod";

export const clientSchema = z.object({
  name: z.string().min(1, "El nombre es obligatorio").max(100),
  email: z.string().email("Email inválido").optional().or(z.literal("")),
  nif: z.string().max(20).optional().or(z.literal("")),
  address: z.string().max(100).optional().or(z.literal("")),
  city: z.string().max(100).optional().or(z.literal("")),
  zipCode: z.string().max(10).optional().or(z.literal("")),
  country: z.string().max(100).optional().or(z.literal("")),
  phone: z.string().max(20).optional().or(z.literal("")),
  notes: z.string().max(500).optional().or(z.literal("")),
});

export const serviceSchema = z.object({
  name: z.string().min(1, "El nombre es obligatorio").max(100),
  description: z.string().max(300).optional().or(z.literal("")),
  unitPrice: z.number().min(0, "El precio debe ser positivo"),
  unit: z.string().max(20).optional(),
});

export const invoiceItemSchema = z.object({
  id: z.string().optional(),
  description: z.string().min(1, "La descripción es obligatoria").max(200),
  quantity: z.number().min(0.01, "La cantidad debe ser mayor que 0"),
  unitPrice: z.number().min(0, "El precio debe ser positivo"),
  total: z.number(),
});

export const invoiceSchema = z.object({
  clientId: z.string().min(1, "El cliente es obligatorio"),
  issueDate: z.string().min(1, "La fecha de emisión es obligatoria"),
  dueDate: z.string().min(1, "La fecha de vencimiento es obligatoria"),
  taxRate: z.number().min(0).max(100),
  notes: z.string().max(500).optional().or(z.literal("")),
  items: z.array(invoiceItemSchema).min(1, "Añade al menos un concepto"),
});

export const settingsSchema = z.object({
  name: z.string().max(100).optional(),
  companyName: z.string().max(100).optional().or(z.literal("")),
  nif: z.string().max(20).optional().or(z.literal("")),
  address: z.string().max(200).optional().or(z.literal("")),
  city: z.string().max(100).optional().or(z.literal("")),
  zipCode: z.string().max(10).optional().or(z.literal("")),
  country: z.string().max(100).optional().or(z.literal("")),
  phone: z.string().max(20).optional().or(z.literal("")),
  iban: z.string().max(34).optional().or(z.literal("")),
  defaultTaxRate: z.number().min(0).max(100),
  invoicePrefix: z.string().min(1).max(10),
  defaultNotes: z.string().max(500).optional().or(z.literal("")),
  defaultDueDays: z.number().min(1).max(365),
});

export const deliveryNoteItemSchema = z.object({
  id: z.string().optional(),
  description: z.string().min(1, "La descripción es obligatoria").max(200),
  quantity: z.number().min(0.01, "La cantidad debe ser mayor que 0"),
  unitPrice: z.number().min(0, "El precio debe ser positivo"),
  total: z.number(),
});

export const deliveryNoteSchema = z.object({
  clientId: z.string().min(1, "El cliente es obligatorio"),
  issueDate: z.string().min(1, "La fecha de emisión es obligatoria"),
  deliveryDate: z.string().optional(),
  taxRate: z.number().min(0).max(100),
  notes: z.string().max(500).optional().or(z.literal("")),
  items: z.array(deliveryNoteItemSchema).min(1, "Añade al menos un concepto"),
});


export type ClientSchema = z.infer<typeof clientSchema>;
export type ServiceSchema = z.infer<typeof serviceSchema>;
export type InvoiceSchema = z.infer<typeof invoiceSchema>;
export type SettingsSchema = z.infer<typeof settingsSchema>;
export type DeliveryNoteSchema = z.infer<typeof deliveryNoteSchema>;