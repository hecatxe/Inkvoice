import { unstable_cache } from "next/cache";
import { prisma } from "@/lib/prisma";

export const getInvoices = unstable_cache(
  async (userId: string) => {
    return prisma.invoice.findMany({
      where: { userId },
      include: { client: true },
      orderBy: { createdAt: "desc" },
    });
  },
  ["invoices"],
  {
    revalidate: 30,
    tags: ["invoices"],
  }
);

export const getClients = unstable_cache(
  async (userId: string) => {
    return prisma.client.findMany({
      where: { userId },
      orderBy: { name: "asc" },
    });
  },
  ["clients"],
  {
    revalidate: 30,
    tags: ["clients"],
  }
);

export const getServices = unstable_cache(
  async (userId: string) => {
    return prisma.service.findMany({
      where: { userId },
      orderBy: { name: "asc" },
    });
  },
  ["services"],
  {
    revalidate: 30,
    tags: ["services"],
  }
);

export const getDeliveryNotes = unstable_cache(
  async (userId: string) => {
    return prisma.deliveryNote.findMany({
      where: { userId },
      include: { client: true },
      orderBy: { createdAt: "desc" },
    });
  },
  ["delivery-notes"],
  {
    revalidate: 30,
    tags: ["delivery-notes"],
  }
);

export const getDashboardStats = unstable_cache(
  async (userId: string) => {
    const [invoices, clients, deliveryNotes] = await Promise.all([
      prisma.invoice.findMany({
        where: { userId },
        include: { client: true },
      }),
      prisma.client.findMany({ where: { userId } }),
      prisma.deliveryNote.findMany({ where: { userId } }),
    ]);

    return { invoices, clients, deliveryNotes };
  },
  ["dashboard-stats"],
  {
    revalidate: 30,
    tags: ["invoices", "clients", "delivery-notes"],
  }
);