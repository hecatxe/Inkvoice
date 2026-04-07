import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { notFound } from "next/navigation";
import InvoiceForm from "@/components/invoices/invoice-form";

export const metadata = { title: "Editar factura" };

export default async function EditInvoicePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const session = await getServerSession(authOptions);
  const { id } = await params;

  const [invoice, clients, services] = await Promise.all([
    prisma.invoice.findFirst({
      where: { id, userId: session!.user.id },
      include: { items: true },
    }),
    prisma.client.findMany({
      where: { userId: session!.user.id },
      orderBy: { name: "asc" },
    }),
    prisma.service.findMany({
      where: { userId: session!.user.id },
      orderBy: { name: "asc" },
    }),
  ]);

  if (!invoice) notFound();

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-zinc-900">Editar factura</h1>
        <p className="text-zinc-500 mt-1">{invoice.number}</p>
      </div>
      <InvoiceForm clients={clients} services={services} invoice={invoice} />
    </div>
  );
}