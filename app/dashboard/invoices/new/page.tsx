import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import InvoiceForm from "@/components/invoices/invoice-form";

export const metadata = { title: "Nueva factura" };

export default async function NewInvoicePage() {
  const session = await getServerSession(authOptions);

  const [clients, services] = await Promise.all([
    prisma.client.findMany({
      where: { userId: session!.user.id },
      orderBy: { name: "asc" },
    }),
    prisma.service.findMany({
      where: { userId: session!.user.id },
      orderBy: { name: "asc" },
    }),
  ]);

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-zinc-900">Nueva factura</h1>
        <p className="text-zinc-500 mt-1">Rellena los datos para crear una nueva factura</p>
      </div>
      <InvoiceForm clients={clients} services={services} />
    </div>
  );
}