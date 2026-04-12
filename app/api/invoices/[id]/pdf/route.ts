import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { renderToBuffer } from "@react-pdf/renderer";
import InvoicePDF from "@/components/pdf/invoice-pdf";
import React from "react";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getServerSession(authOptions);
    if (!session) {
      return new Response(JSON.stringify({ error: "No autorizado" }), { status: 401 });
    }

    const { id } = await params;

    const [invoice, user] = await Promise.all([
      prisma.invoice.findFirst({
        where: { id, userId: session.user.id },
        include: { client: true, items: true },
      }),
      prisma.user.findUnique({
        where: { id: session.user.id },
      }),
    ]);

    if (!invoice || !user) {
      return new Response(JSON.stringify({ error: "Factura no encontrada" }), { status: 404 });
    }

    const element = React.createElement(InvoicePDF, { invoice, user });
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const buffer = await renderToBuffer(element as React.ReactElement<any>);

    return new Response(buffer as unknown as BodyInit, {
      headers: {
        "Content-Type": "application/pdf",
        "Content-Disposition": `attachment; filename="${invoice.number}.pdf"`,
      },
    });
  } catch (error) {
    console.error("Error generando PDF:", error);
    return new Response(JSON.stringify({ error: "Error generando PDF", details: String(error) }), { status: 500 });
  }
}