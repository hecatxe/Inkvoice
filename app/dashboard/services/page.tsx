import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { Briefcase, Plus, Pencil } from "lucide-react";
import { formatCurrency } from "@/utils";
import Link from "next/link";
import DeleteButton from "@/components/delete-button";

export const metadata = { title: "Servicios" };

export default async function ServicesPage() {
  const session = await getServerSession(authOptions);

  const services = await prisma.service.findMany({
    where: { userId: session!.user.id },
    orderBy: { createdAt: "desc" },
  });

  return (
    <div>
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-bold text-zinc-900">Servicios</h1>
          <p className="text-zinc-500 mt-1">Tus servicios habituales</p>
        </div>
        <Link
          href="/dashboard/services/new"
          className="flex items-center gap-2 bg-zinc-900 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-zinc-700 transition-colors"
        >
          <Plus className="w-4 h-4" />
          Nuevo servicio
        </Link>
      </div>

      {services.length === 0 ? (
        <div className="text-center py-16 text-zinc-400">
          <Briefcase className="w-10 h-10 mx-auto mb-3 opacity-40" />
          <p className="font-medium">No tienes servicios todavía</p>
          <p className="text-sm mt-1">
            Añade servicios habituales para usarlos en tus facturas
          </p>
        </div>
      ) : (
        <>
        <div className="hidden md:block bg-white rounded-xl border border-zinc-200 overflow-hidden">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-zinc-100 bg-zinc-50">
                <th className="text-left px-4 py-3 font-medium text-zinc-500">
                  Nombre
                </th>
                <th className="text-left px-4 py-3 font-medium text-zinc-500">
                  Descripción
                </th>
                <th className="text-left px-4 py-3 font-medium text-zinc-500">
                  Precio
                </th>
                <th className="text-left px-4 py-3 font-medium text-zinc-500">
                  Unidad
                </th>
                <th className="text-left px-4 py-3 font-medium text-zinc-500">
                  Acciones
                </th>
              </tr>
            </thead>
            <tbody>
              {services.map((service) => (
                <tr
                  key={service.id}
                  className="border-b border-zinc-100 last:border-0 hover:bg-zinc-50 transition-colors"
                >
                  <td className="px-4 py-3 font-medium text-zinc-900">
                    {service.name}
                  </td>
                  <td className="px-4 py-3 text-zinc-500">
                    {service.description ?? "—"}
                  </td>
                  <td className="px-4 py-3 font-medium text-zinc-900">
                    {formatCurrency(service.unitPrice)}
                  </td>
                  <td className="px-4 py-3 text-zinc-500">
                    {service.unit ?? "—"}
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-3">
                      <Link
                        href={`/dashboard/services/${service.id}/edit`}
                        className="flex items-center gap-1.5 text-xs text-zinc-500 hover:text-zinc-900 transition-colors"
                      >
                        <Pencil className="w-3 h-3" />
                        Editar
                      </Link>
                      <DeleteButton
                        endpoint={`/api/services/${service.id}`}
                        onSuccess="/dashboard/services"
                      />
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {/* Móvil */}
        <div className="md:hidden space-y-3">
            {services.map((service) => (
              <div
                key={service.id}
                className="bg-white rounded-xl border border-zinc-200 p-4"
              >
                {/* Cabecera de la tarjeta */}
                <div className="flex items-start justify-between mb-3">
                  <div>
                    <p className="font-semibold text-zinc-900">{service.name}</p>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2 text-sm mb-4">
                  <div>
                    <p className="text-xs text-zinc-400 mb-0.5">Descripción</p>
                    <p className="text-zinc-700">{service.description ?? "—"}</p>
                  </div>
                  <div>
                    <p className="text-xs text-zinc-400 mb-0.5">Precio</p>
                    <p className="text-zinc-700">{formatCurrency(service.unitPrice)}</p>
                  </div>
                  <div className="col-span-2">
                    <p className="text-xs text-zinc-400 mb-0.5">Unidad</p>
                    <p className="text-zinc-700">{service.unit ?? "—"}</p>
                  </div>
                </div>
                <div className="flex items-center gap-3 pt-3 border-t border-zinc-100">
                  <Link
                    href={`/dashboard/services/${service.id}/edit`}
                    className="flex items-center gap-1.5 text-xs text-zinc-500 hover:text-zinc-900 transition-colors"
                  >
                    <Pencil className="w-3 h-3" />
                    Editar
                  </Link>
                  <DeleteButton
                     endpoint={`/api/services/${service.id}`}
                        onSuccess="/dashboard/services"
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
