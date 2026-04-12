import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import InvoiceForm from "@/components/invoices/invoice-form";
import { getClients, getServices } from "@/lib/queries";

export const metadata = { title: "Nueva factura" };

export default async function NewInvoicePage() {
  const session = await getServerSession(authOptions);

  const [clients, services] = await Promise.all([
  getClients(session!.user.id),
  getServices(session!.user.id),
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