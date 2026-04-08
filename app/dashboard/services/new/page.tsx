import ServiceForm from "@/components/services/service-form";

export const metadata = { title: "Nuevo servicio" };

export default function NewServicePage() {
  return (
    <div>
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-zinc-900">Nuevo servicio</h1>
        <p className="text-zinc-500 mt-1">
          Añade un servicio habitual para usarlo en tus facturas
        </p>
      </div>
      <div className="max-w-2xl mx-auto">
        <ServiceForm />
      </div>
    </div>
  );
}
