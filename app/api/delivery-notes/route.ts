import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { deliveryNoteSchema } from "@/lib/validations";
import { generateInvoiceNumber, calculateSubtotal, calculateTax, calculateTotal, calculateItemTotal } from "@/utils";
import { z } from "zod";
import { revalidateTag } from "next/cache";

export async function GET() {
  try {
    const session = await getServerSession(authOptions);
    if (!session) return NextResponse.json({ error: "No autorizado" }, { status: 401 });

    const deliveryNotes = await prisma.deliveryNote.findMany({
      where: { userId: session.user.id },
      include: { client: true },
      orderBy: { createdAt: "desc" },
    });

    return NextResponse.json({ data: deliveryNotes });
  } catch {
    return NextResponse.json({ error: "Error interno" }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session) return NextResponse.json({ error: "No autorizado" }, { status: 401 });

    const body = await request.json();
    const data = deliveryNoteSchema.parse(body);

    const user = await prisma.user.findUnique({
      where: { id: session.user.id },
    });

    if (!user) return NextResponse.json({ error: "Usuario no encontrado" }, { status: 404 });

    const number = generateInvoiceNumber(
      `ALB-${user.invoicePrefix}`,
      user.nextInvoiceNumber
    );

    const subtotal = calculateSubtotal(data.items);
    const taxAmount = calculateTax(subtotal, data.taxRate);
    const total = calculateTotal(subtotal, taxAmount);

    const deliveryNote = await prisma.deliveryNote.create({
      data: {
        userId: session.user.id,
        clientId: data.clientId,
        number,
        issueDate: new Date(data.issueDate),
        deliveryDate: data.deliveryDate ? new Date(data.deliveryDate) : null,
        taxRate: data.taxRate,
        subtotal,
        taxAmount,
        total,
        notes: data.notes,
        items: {
          create: data.items.map((item, index) => ({
            description: item.description,
            quantity: item.quantity,
            unitPrice: item.unitPrice,
            total: calculateItemTotal(item.quantity, item.unitPrice),
            position: index,
          })),
        },
      },
      include: { client: true, items: true },
    });
    revalidateTag("fetch", "delivery-notes");
    return NextResponse.json({ data: deliveryNote }, { status: 201 });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: error.issues[0].message }, { status: 400 });
    }
    return NextResponse.json({ error: "Error interno" }, { status: 500 });
  }
}