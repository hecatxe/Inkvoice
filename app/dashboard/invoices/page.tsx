import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { FileText, Plus, Pencil } from "lucide-react";
import { formatCurrency, formatDate } from "@/utils";
import Link from "next/link";
import StatusSelect from "@/components/invoices/status-select";
import DownloadPDFButton from "@/components/invoices/download-pdf-button";
import DeleteButton from "@/components/delete-button";

export const metadata = { title: "Facturas" };

export default async function InvoicesPage() {
  const session = await getServerSession(authOptions);

  const invoices = await prisma.invoice.findMany({
    where: { userId: session!.user.id },
    include: { client: true },
    orderBy: { createdAt: "desc" },
  });

  return (
    <div>
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-bold text-zinc-900">Facturas</h1>
          <p className="text-zinc-500 mt-1">
            {invoices.length} facturas en total
          </p>
        </div>
        <Link
          href="/dashboard/invoices/new"
          className="flex items-center gap-2 bg-zinc-900 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-zinc-700 transition-colors"
        >
          <Plus className="w-4 h-4" />
          Nueva factura
        </Link>
      </div>

      {invoices.length === 0 ? (
        <div className="text-center py-16 text-zinc-400">
          <FileText className="w-10 h-10 mx-auto mb-3 opacity-40" />
          <p className="font-medium">No tienes facturas todavía</p>
          <p className="text-sm mt-1">Crea tu primera factura</p>
        </div>
      ) : (
        <>
          <div className="hidden lg:block bg-white rounded-xl border border-zinc-200 overflow-hidden">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-zinc-100 bg-zinc-50">
                  <th className="text-left px-4 py-3 font-medium text-zinc-500">
                    Número
                  </th>
                  <th className="text-left px-4 py-3 font-medium text-zinc-500">
                    Cliente
                  </th>
                  <th className="text-left px-4 py-3 font-medium text-zinc-500">
                    Fecha
                  </th>
                  <th className="text-left px-4 py-3 font-medium text-zinc-500">
                    Vencimiento
                  </th>
                  <th className="text-left px-4 py-3 font-medium text-zinc-500">
                    Total
                  </th>
                  <th className="text-left px-4 py-3 font-medium text-zinc-500">
                    Estado
                  </th>
                  <th className="text-left px-4 py-3 font-medium text-zinc-500">
                    Acciones
                  </th>
                </tr>
              </thead>
              <tbody>
                {invoices.map((invoice) => (
                  <tr
                    key={invoice.id}
                    className="border-b border-zinc-100 last:border-0 hover:bg-zinc-50 transition-colors"
                  >
                    <td className="px-4 py-3 font-medium text-zinc-900">
                      {invoice.number}
                    </td>
                    <td className="px-4 py-3 text-zinc-600">
                      {invoice.client.name}
                    </td>
                    <td className="px-4 py-3 text-zinc-500">
                      {formatDate(invoice.issueDate)}
                    </td>
                    <td className="px-4 py-3 text-zinc-500">
                      {formatDate(invoice.dueDate)}
                    </td>
                    <td className="px-4 py-3 font-medium text-zinc-900">
                      {formatCurrency(invoice.total)}
                    </td>
                    <td className="px-4 py-3">
                      <StatusSelect
                        invoiceId={invoice.id}
                        currentStatus={invoice.status}
                      />
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <DownloadPDFButton
                          invoiceId={invoice.id}
                          invoiceNumber={invoice.number}
                        />
                        <Link
                          href={`/dashboard/invoices/${invoice.id}/edit`}
                          className="flex items-center gap-1.5 text-xs text-zinc-500 hover:text-zinc-900 transition-colors"
                        >
                          <Pencil className="w-3 h-3" />
                          Editar
                        </Link>
                        <DeleteButton
                          endpoint={`/api/invoices/${invoice.id}`}
                          onSuccess="/dashboard/invoices"
                        />
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Móvil */}
          <div className="lg:hidden space-y-3">
            {invoices.map((invoice) => (
              <div
                key={invoice.id}
                className="bg-white rounded-xl border border-zinc-200 p-4"
              >
                {/* Cabecera de la tarjeta */}
                <div className="flex items-start justify-between mb-3">
                  <div>
                    <p className="font-semibold text-zinc-900">
                      {invoice.number}
                    </p>
                    <p className="text-sm text-zinc-500 mt-0.5">
                      {invoice.client.name}
                    </p>
                  </div>
                  <StatusSelect
                    invoiceId={invoice.id}
                    currentStatus={invoice.status}
                  />
                </div>

                <div className="grid grid-cols-2 gap-2 text-sm mb-4">
                  <div>
                    <p className="text-xs text-zinc-400 mb-0.5">Emisión</p>
                    <p className="text-zinc-700">
                      {formatDate(invoice.issueDate)}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-zinc-400 mb-0.5">Vencimiento</p>
                    <p className="text-zinc-700">
                      {formatDate(invoice.dueDate)}
                    </p>
                  </div>
                  <div className="col-span-2">
                    <p className="text-xs text-zinc-400 mb-0.5">Total</p>
                    <p className="font-semibold text-zinc-900 text-base">
                      {formatCurrency(invoice.total)}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-3 pt-3 border-t border-zinc-100">
                  <DownloadPDFButton
                    invoiceId={invoice.id}
                    invoiceNumber={invoice.number}
                  />
                  <Link
                    href={`/dashboard/invoices/${invoice.id}/edit`}
                    className="flex items-center gap-1.5 text-xs text-zinc-500 hover:text-zinc-900 transition-colors"
                  >
                    <Pencil className="w-3 h-3" />
                    Editar
                  </Link>
                  <DeleteButton
                    endpoint={`/api/invoices/${invoice.id}`}
                    onSuccess="/dashboard/invoices"
                  />
                </div>
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
