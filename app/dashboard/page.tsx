import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { formatCurrency } from "@/utils";
import { FileText, Users, ClipboardList, TrendingUp } from "lucide-react";
import MonthlyRevenueChart from "@/components/graficas/monthly-revenue";
import ClientRevenueChart from "@/components/graficas/client-revenue";
import InvoiceStatusChart from "@/components/graficas/invoice-status";

export const metadata = { title: "Dashboard" };

export default async function DashboardPage() {
  const session = await getServerSession(authOptions);

  const [invoices, clients, deliveryNotes] = await Promise.all([
    prisma.invoice.findMany({
      where: { userId: session!.user.id },
      include: { client: true },
    }),
    prisma.client.findMany({
      where: { userId: session!.user.id },
    }),
    prisma.deliveryNote.findMany({
      where: { userId: session!.user.id },
    }),
  ]);

  // Stats
  const totalRevenue = invoices
    .filter((i) => i.status === "PAID")
    .reduce((sum, i) => sum + i.total, 0);

  const pendingRevenue = invoices
    .filter((i) => i.status === "SENT")
    .reduce((sum, i) => sum + i.total, 0);

  const overdueRevenue = invoices
    .filter((i) => i.status === "OVERDUE")
    .reduce((sum, i) => sum + i.total, 0);

  const currentMonth = new Date().getMonth();
  const currentYear = new Date().getFullYear();

  const monthRevenue = invoices
    .filter((i) => {
      const date = new Date(i.issueDate);
      return (
        i.status === "PAID" &&
        date.getMonth() === currentMonth &&
        date.getFullYear() === currentYear
      );
    })
    .reduce((sum, i) => sum + i.total, 0);

  // Datos para gráfica de ingresos por mes
  const months = [
    "Ene",
    "Feb",
    "Mar",
    "Abr",
    "May",
    "Jun",
    "Jul",
    "Ago",
    "Sep",
    "Oct",
    "Nov",
    "Dic",
  ];
  const monthlyData = months.map((month, index) => ({
    month,
    revenue: invoices
      .filter((i) => {
        const date = new Date(i.issueDate);
        return (
          i.status === "PAID" &&
          date.getMonth() === index &&
          date.getFullYear() === currentYear
        );
      })
      .reduce((sum, i) => sum + i.total, 0),
  }));

  // Datos para gráfica de facturación por cliente
  const clientRevenueMap = new Map<string, number>();
  invoices
    .filter((i) => i.status === "PAID")
    .forEach((i) => {
      const current = clientRevenueMap.get(i.client.name) ?? 0;
      clientRevenueMap.set(i.client.name, current + i.total);
    });

  const clientData = Array.from(clientRevenueMap.entries())
    .map(([name, value]) => ({ name, value }))
    .sort((a, b) => b.value - a.value)
    .slice(0, 5);

  // Datos para gráfica de estados
  const statusData = [
    {
      name: "Borrador",
      value: invoices.filter((i) => i.status === "DRAFT").length,
      color: "#a1a1aa",
    },
    {
      name: "Enviada",
      value: invoices.filter((i) => i.status === "SENT").length,
      color: "#3b82f6",
    },
    {
      name: "Pagada",
      value: invoices.filter((i) => i.status === "PAID").length,
      color: "#10b981",
    },
    {
      name: "Vencida",
      value: invoices.filter((i) => i.status === "OVERDUE").length,
      color: "#ef4444",
    },
  ].filter((s) => s.value > 0);

  const stats = [
    {
      label: "Ingresos totales",
      value: formatCurrency(totalRevenue),
      icon: TrendingUp,
      color: "text-emerald-600",
      bg: "bg-emerald-50",
    },
    {
      label: "Este mes",
      value: formatCurrency(monthRevenue),
      icon: TrendingUp,
      color: "text-blue-600",
      bg: "bg-blue-50",
    },
    {
      label: "Pendiente de cobro",
      value: formatCurrency(pendingRevenue),
      icon: FileText,
      color: "text-amber-600",
      bg: "bg-amber-50",
    },
    {
      label: "Vencido",
      value: formatCurrency(overdueRevenue),
      icon: FileText,
      color: "text-red-600",
      bg: "bg-red-50",
    },
  ];

  const quickStats = [
    { label: "Facturas", value: invoices.length, icon: FileText },
    { label: "Clientes", value: clients.length, icon: Users },
    { label: "Albaranes", value: deliveryNotes.length, icon: ClipboardList },
  ];

  return (
    <div>
      <div className="mb-8">
        <h1 className="font-display text-2xl font-bold text-zinc-900">
          Bienvenido/a, {session?.user.name ?? "usuario"}
        </h1>
        <p className="text-zinc-500 mt-1">
          Aquí tienes un resumen de tu actividad
        </p>
      </div>

      {/* Stats principales */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        {stats.map((stat) => (
          <div
            key={stat.label}
            className="bg-white rounded-xl border border-zinc-200 p-5"
          >
            <div className={`inline-flex p-2 rounded-lg ${stat.bg} mb-3`}>
              <stat.icon className={`w-4 h-4 ${stat.color}`} />
            </div>
            <p className="text-sm text-zinc-500">{stat.label}</p>
            <p className="text-xl font-bold text-zinc-900 mt-0.5">
              {stat.value}
            </p>
          </div>
        ))}
      </div>

      {/* Quick stats */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 mb-6">
        {quickStats.map((stat) => (
          <div
            key={stat.label}
            className="bg-white rounded-xl border border-zinc-200 p-5 flex items-center gap-4"
          >
            <div className="bg-zinc-100 p-2 rounded-lg shrink-0">
              <stat.icon className="w-4 h-4 text-zinc-600" />
            </div>
            <div>
              <p className="text-xl sm:text-2xl font-bold text-zinc-900">
                {stat.value}
              </p>
              <p className="text-sm sm:text-sm text-zinc-500">{stat.label}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Gráficas */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 mb-6">
        {/* Ingresos por mes */}
        <div className="lg:col-span-2 bg-white rounded-xl border border-zinc-200 p-5">
          <h2 className="font-semibold text-zinc-900 mb-4">Ingresos por mes</h2>
          <MonthlyRevenueChart data={monthlyData} />
        </div>

        {/* Facturas por estado */}
        <div className="bg-white rounded-xl border border-zinc-200 p-5">
          <h2 className="font-semibold text-zinc-900 mb-1">
            Facturas por estado
          </h2>
          <InvoiceStatusChart data={statusData} />
        </div>
      </div>

      {/* Facturación por cliente */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 mb-6">
        <div className="bg-white rounded-xl border border-zinc-200 p-5">
          <h2 className="font-semibold text-zinc-900 mb-1">Top clientes</h2>
          <ClientRevenueChart data={clientData} />
        </div>

        {/* Últimas facturas */}
        <div className="lg:col-span-2 bg-white rounded-xl border border-zinc-200 overflow-hidden">
          <div className="px-5 py-4 border-b border-zinc-100">
            <h2 className="font-semibold text-zinc-900">Últimas facturas</h2>
          </div>
          {invoices.length === 0 ? (
            <div className="text-center py-10 text-zinc-400">
              <p className="text-sm">No tienes facturas todavía</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-zinc-100 bg-zinc-50">
                    <th className="text-left px-5 py-3 font-medium text-zinc-500">
                      Número
                    </th>
                    <th className="text-left px-5 py-3 font-medium text-zinc-500">
                      Cliente
                    </th>
                    <th className="text-left px-5 py-3 font-medium text-zinc-500">
                      Total
                    </th>
                    <th className="text-left px-5 py-3 font-medium text-zinc-500">
                      Estado
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {invoices.slice(0, 5).map((invoice) => (
                    <tr
                      key={invoice.id}
                      className="border-b border-zinc-100 last:border-0 hover:bg-zinc-50 transition-colors"
                    >
                      <td className="px-5 py-3 font-medium text-zinc-900">
                        {invoice.number}
                      </td>
                      <td className="px-5 py-3 text-zinc-600">
                        {invoice.client.name}
                      </td>
                      <td className="px-5 py-3 text-zinc-600">
                        {formatCurrency(invoice.total)}
                      </td>
                      <td className="px-5 py-3">
                        <span
                          className={`px-2 py-1 rounded-full text-xs font-medium ${
                            invoice.status === "PAID"
                              ? "bg-emerald-100 text-emerald-700"
                              : invoice.status === "SENT"
                                ? "bg-blue-100 text-blue-700"
                                : invoice.status === "OVERDUE"
                                  ? "bg-red-100 text-red-700"
                                  : "bg-zinc-100 text-zinc-600"
                          }`}
                        >
                          {invoice.status === "PAID"
                            ? "Pagada"
                            : invoice.status === "SENT"
                              ? "Enviada"
                              : invoice.status === "OVERDUE"
                                ? "Vencida"
                                : "Borrador"}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
