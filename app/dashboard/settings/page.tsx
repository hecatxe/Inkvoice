import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";

export const metadata = { title: "Ajustes" };

export default async function SettingsPage() {
  const session = await getServerSession(authOptions);

  return (
    <div>
      <h1 className="text-2xl font-bold text-zinc-900 mb-8">Ajustes</h1>
      <div className="bg-white rounded-xl border border-zinc-200 p-6 max-w-lg">
        <p className="text-zinc-500 text-sm">
          Configuración tde perfil, datos de empresa y preferencias de facturación.
        </p>
      </div>
    </div>
  );
}