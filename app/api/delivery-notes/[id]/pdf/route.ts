import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { renderToBuffer } from "@react-pdf/renderer";
import DeliveryNotePDF from "@/components/pdf/delivery-note-pdf";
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

    const [deliveryNote, user] = await Promise.all([
      prisma.deliveryNote.findFirst({
        where: { id, userId: session.user.id },
        include: { client: true, items: true },
      }),
      prisma.user.findUnique({
        where: { id: session.user.id },
      }),
    ]);

    if (!deliveryNote || !user) {
      return new Response(JSON.stringify({ error: "Albarán no encontrado" }), { status: 404 });
    }
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const element = React.createElement(DeliveryNotePDF, { deliveryNote, user } as any);
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const buffer = await renderToBuffer(element as React.ReactElement<any>);

    return new Response(buffer as unknown as BodyInit, {
      headers: {
        "Content-Type": "application/pdf",
        "Content-Disposition": `attachment; filename="${deliveryNote.number}.pdf"`,
      },
    });
  } catch (error) {
    console.error("Error generando PDF:", error);
    return new Response(JSON.stringify({ error: "Error generando PDF" }), { status: 500 });
  }
}