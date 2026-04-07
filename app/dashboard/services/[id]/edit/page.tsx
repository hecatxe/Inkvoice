import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { notFound } from "next/navigation";
import ServiceForm from "@/components/services/service-form";

export const metadata = { title: "Editar servicio" };

export default async function EditServicePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const session = await getServerSession(authOptions);
  const { id } = await params;

  const service = await prisma.service.findFirst({
    where: { id, userId: session!.user.id },
  });

  if (!service) notFound();

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-zinc-900">Editar servicio</h1>
        <p className="text-zinc-500 mt-1">{service.name}</p>
      </div>
      <ServiceForm service={service} />
    </div>
  );
}