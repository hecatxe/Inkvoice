export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen bg-zinc-50 flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <h1 className="font-logo text-3xl font-bold text-zinc-900">Inkvoice</h1>
          <p className="text-zinc-500 mt-1">Facturación profesional</p>
        </div>
        {children}
      </div>
    </div>
  );
}