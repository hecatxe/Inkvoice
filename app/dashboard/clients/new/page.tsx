import ClientForm from "@/components/clients/client-form";

export const metadata = { title: "Nuevo cliente" };

export default function NewClientPage() {
  return (
    <div>
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-zinc-900">Nuevo cliente</h1>
        <p className="text-zinc-500 mt-1">Añade los datos de tu nuevo cliente</p>
      </div>
      <ClientForm />
    </div>
  );
}