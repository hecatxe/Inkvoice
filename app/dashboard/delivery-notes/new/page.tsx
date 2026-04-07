import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import DeliveryNoteForm from "@/components/delivery-notes/delivery-note-form";

export const metadata = { title: "Nuevo albarán" };

export default async function NewDeliveryNotePage() {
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
        <h1 className="text-2xl font-bold text-zinc-900">Nuevo albarán</h1>
        <p className="text-zinc-500 mt-1">Rellena los datos para crear un nuevo albarán</p>
      </div>
      <DeliveryNoteForm clients={clients} services={services} />
    </div>
  );
}