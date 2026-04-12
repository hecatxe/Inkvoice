import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { deliveryNoteSchema } from "@/lib/validations";
import { calculateSubtotal, calculateTax, calculateTotal, calculateItemTotal } from "@/utils";
import { z } from "zod";
import { revalidateTag } from "next/cache";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getServerSession(authOptions);
    if (!session) return NextResponse.json({ error: "No autorizado" }, { status: 401 });

    const { id } = await params;

    const deliveryNote = await prisma.deliveryNote.findFirst({
      where: { id, userId: session.user.id },
      include: { client: true, items: true },
    });

    if (!deliveryNote) {
      return NextResponse.json({ error: "Albarán no encontrado" }, { status: 404 });
    }

    return NextResponse.json({ data: deliveryNote });
  } catch {
    return NextResponse.json({ error: "Error interno" }, { status: 500 });
  }
}

export async function PUT(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getServerSession(authOptions);
    if (!session) return NextResponse.json({ error: "No autorizado" }, { status: 401 });

    const { id } = await params;
    const body = await request.json();
    const data = deliveryNoteSchema.parse(body);

    const existing = await prisma.deliveryNote.findFirst({
      where: { id, userId: session.user.id },
    });

    if (!existing) {
      return NextResponse.json({ error: "Albarán no encontrado" }, { status: 404 });
    }

    if (existing.status === "CONVERTED") {
      return NextResponse.json(
        { error: "No puedes editar un albarán ya convertido en factura" },
        { status: 400 }
      );
    }

    const subtotal = calculateSubtotal(data.items);
    const taxAmount = calculateTax(subtotal, data.taxRate);
    const total = calculateTotal(subtotal, taxAmount);

    await prisma.deliveryNoteItem.deleteMany({ where: { deliveryNoteId: id } });

    const deliveryNote = await prisma.deliveryNote.update({
      where: { id },
      data: {
        clientId: data.clientId,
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
    return NextResponse.json({ data: deliveryNote });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: error.issues[0].message }, { status: 400 });
    }
    return NextResponse.json({ error: "Error interno" }, { status: 500 });
  }
}

export async function DELETE(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getServerSession(authOptions);
    if (!session) return NextResponse.json({ error: "No autorizado" }, { status: 401 });

    const { id } = await params;

    const existing = await prisma.deliveryNote.findFirst({
      where: { id, userId: session.user.id },
    });

    if (!existing) {
      return NextResponse.json({ error: "Albarán no encontrado" }, { status: 404 });
    }

    if (existing.status === "CONVERTED") {
      return NextResponse.json(
        { error: "No puedes eliminar un albarán convertido en factura" },
        { status: 400 }
      );
    }
    revalidateTag("fetch", "delivery-notes");
    await prisma.deliveryNote.delete({ where: { id } });

    return NextResponse.json({ message: "Albarán eliminado" });
  } catch {
    return NextResponse.json({ error: "Error interno" }, { status: 500 });
  }
}