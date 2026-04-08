import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { Users, Plus, Pencil } from "lucide-react";
import Link from "next/link";
import DeleteButton from "@/components/delete-button";

export const metadata = { title: "Clientes" };

export default async function ClientsPage() {
  const session = await getServerSession(authOptions);

  const clients = await prisma.client.findMany({
    where: { userId: session!.user.id },
    orderBy: { createdAt: "desc" },
  });

  return (
    <div>
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-bold text-zinc-900">Clientes</h1>
          <p className="text-zinc-500 mt-1">
            {clients.length} clientes registrados
          </p>
        </div>
        <Link
          href="/dashboard/clients/new"
          className="flex items-center gap-2 bg-zinc-900 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-zinc-700 transition-colors"
        >
          <Plus className="w-4 h-4" />
          Nuevo cliente
        </Link>
      </div>

      {clients.length === 0 ? (
        <div className="text-center py-16 text-zinc-400">
          <Users className="w-10 h-10 mx-auto mb-3 opacity-40" />
          <p className="font-medium">No tienes clientes todavía</p>
          <p className="text-sm mt-1">Crea tu primer cliente para empezar</p>
        </div>
      ) : (
        <div className="bg-white rounded-xl border border-zinc-200 overflow-hidden">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-zinc-100 bg-zinc-50">
                <th className="text-left px-4 py-3 font-medium text-zinc-500">
                  Nombre
                </th>
                <th className="text-left px-4 py-3 font-medium text-zinc-500">
                  Email
                </th>
                <th className="text-left px-4 py-3 font-medium text-zinc-500">
                  Ciudad
                </th>
                <th className="text-left px-4 py-3 font-medium text-zinc-500">
                  NIF
                </th>
                <th className="text-left px-4 py-3 font-medium text-zinc-500">
                  Acciones
                </th>
              </tr>
            </thead>
            <tbody>
              {clients.map((client) => (
                <tr
                  key={client.id}
                  className="border-b border-zinc-100 last:border-0 hover:bg-zinc-50 transition-colors"
                >
                  <td className="px-4 py-3 font-medium text-zinc-900">
                    {client.name}
                  </td>
                  <td className="px-4 py-3 text-zinc-500">
                    {client.email ?? "—"}
                  </td>
                  <td className="px-4 py-3 text-zinc-500">
                    {client.city ?? "—"}
                  </td>
                  <td className="px-4 py-3 text-zinc-500">
                    {client.nif ?? "—"}
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-3">
                      <Link
                        href={`/dashboard/clients/${client.id}/edit`}
                        className="flex items-center gap-1.5 text-xs text-zinc-500 hover:text-zinc-900 transition-colors"
                      >
                        <Pencil className="w-3 h-3" />
                        Editar
                      </Link>
                      <DeleteButton
                        endpoint={`/api/clients/${client.id}`}
                        onSuccess="/dashboard/clients"
                      />
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
