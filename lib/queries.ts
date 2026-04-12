import { prisma } from "@/lib/prisma";

export async function getInvoices(userId: string) {
  return prisma.invoice.findMany({
    where: { userId },
    include: { client: true },
    orderBy: { createdAt: "desc" },
  });
}

export async function getClients(userId: string) {
  return prisma.client.findMany({
    where: { userId },
    orderBy: { name: "asc" },
  });
}

export async function getServices(userId: string) {
  return prisma.service.findMany({
    where: { userId },
    orderBy: { name: "asc" },
  });
}

export async function getDeliveryNotes(userId: string) {
  return prisma.deliveryNote.findMany({
    where: { userId },
    include: { client: true },
    orderBy: { createdAt: "desc" },
  });
}

export async function getDashboardStats(userId: string) {
  const [invoices, clients, deliveryNotes] = await Promise.all([
    prisma.invoice.findMany({
      where: { userId },
      include: { client: true },
    }),
    prisma.client.findMany({ where: { userId } }),
    prisma.deliveryNote.findMany({ where: { userId } }),
  ]);

  return { invoices, clients, deliveryNotes };
}