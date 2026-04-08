import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { notFound } from "next/navigation";
import ClientForm from "@/components/clients/client-form";

export const metadata = { title: "Editar cliente" };

export default async function EditClientPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const session = await getServerSession(authOptions);
  const { id } = await params;

  const client = await prisma.client.findFirst({
    where: { id, userId: session!.user.id },
  });

  if (!client) notFound();

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-zinc-900">Editar cliente</h1>
        <p className="text-zinc-500 mt-1">{client.name}</p>
      </div>
      <div className="max-w-2xl mx-auto">
        <ClientForm client={client} />
      </div>
      
    </div>
  );
}