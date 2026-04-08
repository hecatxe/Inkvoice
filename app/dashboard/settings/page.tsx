import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import SettingsForm from "@/components/settings/settings-form";

export const metadata = { title: "Ajustes" };

export default async function SettingsPage() {
  const session = await getServerSession(authOptions);

  const user = await prisma.user.findUnique({
    where: { id: session!.user.id },
  });

  if (!user) return null;

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-zinc-900">Ajustes</h1>
        <p className="text-zinc-500 mt-1">
          Configura tu perfil y preferencias de facturación
        </p>
      </div>
      <div className="max-w-2xl mx-auto">
        <SettingsForm user={user} />
      </div>
    </div>
  );
}
