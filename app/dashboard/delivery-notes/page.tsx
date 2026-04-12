import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { ClipboardList, Plus, FileText, Pencil } from "lucide-react";
import {
  formatCurrency,
  formatDate,
  getDeliveryNoteStatusLabel,
  getDeliveryNoteStatusColor,
} from "@/utils";
import Link from "next/link";
import ConvertToInvoiceButton from "@/components/delivery-notes/convert-to-invoice-button";
import DeleteButton from "@/components/ui/delete-button";
import DownloadDeliveryNotePDFButton from "@/components/delivery-notes/download-pdf-button";
import { getDeliveryNotes } from "@/lib/queries";

export const metadata = { title: "Albaranes" };

export default async function DeliveryNotesPage() {
  const session = await getServerSession(authOptions);

  const deliveryNotes = await getDeliveryNotes(session!.user.id);

  return (
    <div>
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-bold text-zinc-900">Albaranes</h1>
          <p className="text-zinc-500 mt-1">
            {deliveryNotes.length} albaranes en total
          </p>
        </div>
        <Link
          href="/dashboard/delivery-notes/new"
          className="flex items-center gap-2 bg-zinc-900 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-zinc-700 transition-colors"
        >
          <Plus className="w-4 h-4" />
          Nuevo albarán
        </Link>
      </div>

      {deliveryNotes.length === 0 ? (
        <div className="text-center py-16 text-zinc-400">
          <ClipboardList className="w-10 h-10 mx-auto mb-3 opacity-40" />
          <p className="font-medium">No tienes albaranes todavía</p>
          <p className="text-sm mt-1">Crea tu primer albarán</p>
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
                    Emisión
                  </th>
                  <th className="text-left px-4 py-3 font-medium text-zinc-500">
                    Entrega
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
                {deliveryNotes.map((note) => (
                  <tr
                    key={note.id}
                    className="border-b border-zinc-100 last:border-0 hover:bg-zinc-50 transition-colors"
                  >
                    <td className="px-4 py-3 font-medium text-zinc-900">
                      {note.number}
                    </td>
                    <td className="px-4 py-3 text-zinc-600">
                      {note.client.name}
                    </td>
                    <td className="px-4 py-3 text-zinc-500">
                      {formatDate(note.issueDate)}
                    </td>
                    <td className="px-4 py-3 text-zinc-500">
                      {note.deliveryDate ? formatDate(note.deliveryDate) : "—"}
                    </td>
                    <td className="px-4 py-3 font-medium text-zinc-900">
                      {formatCurrency(note.total)}
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={`px-2 py-1 rounded-full text-xs font-medium ${getDeliveryNoteStatusColor(note.status)}`}
                      >
                        {getDeliveryNoteStatusLabel(note.status)}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <DownloadDeliveryNotePDFButton
                          deliveryNoteId={note.id}
                          deliveryNoteNumber={note.number}
                        />
                        {note.status !== "CONVERTED" && (
                          <>
                            <ConvertToInvoiceButton deliveryNoteId={note.id} />
                            <Link
                              href={`/dashboard/delivery-notes/${note.id}/edit`}
                              className="flex items-center gap-1.5 text-xs text-zinc-500 hover:text-zinc-900 transition-colors"
                            >
                              <Pencil className="w-3 h-3" />
                              Editar
                            </Link>
                            <DeleteButton
                              endpoint={`/api/delivery-notes/${note.id}`}
                              onSuccess="/dashboard/delivery-notes"
                            />
                          </>
                        )}
                        {note.status === "CONVERTED" && (
                          <span className="text-violet-600 text-xs font-medium flex items-center gap-1">
                            <FileText className="w-3 h-3" />
                            Convertido
                          </span>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Móvil */}
          <div className="lg:hidden space-y-3">
            {deliveryNotes.map((note) => (
              <div
                key={note.id}
                className="bg-white rounded-xl border border-zinc-200 p-4"
              >
                {/* Cabecera de la tarjeta */}
                <div className="flex items-start justify-between mb-3">
                  <div>
                    <p className="font-semibold text-zinc-900">{note.number}</p>
                    <p className="text-sm text-zinc-500 mt-0.5">
                      {note.client.name}
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2 text-sm mb-4">
                  <div>
                    <p className="text-xs text-zinc-400 mb-0.5">Emisión</p>
                    <p className="text-zinc-700">
                      {formatDate(note.issueDate)}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-zinc-400 mb-0.5">Vencimiento</p>
                  </div>
                  <div className="col-span-2">
                    <p className="text-xs text-zinc-400 mb-0.5">Total</p>
                    <p className="font-semibold text-zinc-900 text-base">
                      {formatCurrency(note.total)}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-3 pt-3 border-t border-zinc-100">
                  <DownloadDeliveryNotePDFButton
                    deliveryNoteId={note.id}
                    deliveryNoteNumber={note.number}
                  />
                  <Link
                    href={`/dashboard/invoices/${note.id}/edit`}
                    className="flex items-center gap-1.5 text-xs text-zinc-500 hover:text-zinc-900 transition-colors"
                  >
                    <Pencil className="w-3 h-3" />
                    Editar
                  </Link>
                  <DeleteButton
                    endpoint={`/api/invoices/${note.id}`}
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
