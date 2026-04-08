import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { notFound } from "next/navigation";
import DeliveryNoteForm from "@/components/delivery-notes/delivery-note-form";

export const metadata = { title: "Editar albarán" };

export default async function EditDeliveryNotePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const session = await getServerSession(authOptions);
  const { id } = await params;

  const [deliveryNote, clients, services] = await Promise.all([
    prisma.deliveryNote.findFirst({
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

  if (!deliveryNote) notFound();

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-zinc-900">Editar albarán</h1>
        <p className="text-zinc-500 mt-1">{deliveryNote.number}</p>
      </div>
      <DeliveryNoteForm clients={clients} services={services} deliveryNote={deliveryNote} />
    </div>
  );
}