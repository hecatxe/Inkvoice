import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";

export default async function DashboardPage() {
  const session = await getServerSession(authOptions);

  return (
    <div>
      <h1 className="text-2xl font-bold text-zinc-900">
        Bienvenida, {session?.user.name ?? "usuario"}
      </h1>
      <p className="text-zinc-500 mt-1">
        Aquí verás un resumen de tu actividad.
      </p>
    </div>
  );
}