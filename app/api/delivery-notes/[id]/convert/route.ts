import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { generateInvoiceNumber } from "@/utils";

export async function POST(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getServerSession(authOptions);
    if (!session) return NextResponse.json({ error: "No autorizado" }, { status: 401 });

    const { id } = await params;

    const deliveryNote = await prisma.deliveryNote.findFirst({
      where: { id, userId: session.user.id },
      include: { items: true },
    });

    if (!deliveryNote) {
      return NextResponse.json({ error: "Albarán no encontrado" }, { status: 404 });
    }

    if (deliveryNote.status === "CONVERTED") {
      return NextResponse.json(
        { error: "Este albarán ya fue convertido en factura" },
        { status: 400 }
      );
    }

    const user = await prisma.user.findUnique({
      where: { id: session.user.id },
    });

    if (!user) return NextResponse.json({ error: "Usuario no encontrado" }, { status: 404 });

    const invoiceNumber = generateInvoiceNumber(
      user.invoicePrefix,
      user.nextInvoiceNumber
    );

    const dueDate = new Date();
    dueDate.setDate(dueDate.getDate() + user.defaultDueDays);

    // Creamos la factura y se actualizamos el albarán
    const [invoice] = await prisma.$transaction([
      prisma.invoice.create({
        data: {
          userId: session.user.id,
          clientId: deliveryNote.clientId,
          number: invoiceNumber,
          issueDate: new Date(),
          dueDate,
          taxRate: deliveryNote.taxRate,
          subtotal: deliveryNote.subtotal,
          taxAmount: deliveryNote.taxAmount,
          total: deliveryNote.total,
          notes: deliveryNote.notes,
          items: {
            create: deliveryNote.items.map((item, index) => ({
              description: item.description,
              quantity: item.quantity,
              unitPrice: item.unitPrice,
              total: item.total,
              position: index,
            })),
          },
        },
      }),
      prisma.deliveryNote.update({
        where: { id },
        data: { status: "CONVERTED" },
      }),
      prisma.user.update({
        where: { id: session.user.id },
        data: { nextInvoiceNumber: { increment: 1 } },
      }),
    ]);

    return NextResponse.json({ data: invoice }, { status: 201 });
  } catch {
    return NextResponse.json({ error: "Error interno" }, { status: 500 });
  }
}