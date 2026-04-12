import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { invoiceSchema } from "@/lib/validations";
import {
  calculateSubtotal,
  calculateTax,
  calculateTotal,
  calculateItemTotal,
} from "@/utils";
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

    const invoice = await prisma.invoice.findFirst({
      where: { id, userId: session.user.id },
      include: { client: true, items: true },
    });

    if (!invoice) {
      return NextResponse.json({ error: "Factura no encontrada" }, { status: 404 });
    }

    return NextResponse.json({ data: invoice });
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
    const data = invoiceSchema.parse(body);

    const existing = await prisma.invoice.findFirst({
      where: { id, userId: session.user.id },
    });

    if (!existing) {
      return NextResponse.json({ error: "Factura no encontrada" }, { status: 404 });
    }

    if (existing.status === "PAID") {
      return NextResponse.json(
        { error: "No puedes editar una factura ya pagada" },
        { status: 400 }
      );
    }

    const subtotal = calculateSubtotal(data.items);
    const taxAmount = calculateTax(subtotal, data.taxRate);
    const total = calculateTotal(subtotal, taxAmount);

    await prisma.invoiceItem.deleteMany({ where: { invoiceId: id } });

    const invoice = await prisma.invoice.update({
      where: { id },
      data: {
        clientId: data.clientId,
        issueDate: new Date(data.issueDate),
        dueDate: new Date(data.dueDate),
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
    revalidateTag("fetch", "invoices");
    return NextResponse.json({ data: invoice });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: error.issues[0].message }, { status: 400 });
    }
    return NextResponse.json({ error: "Error interno" }, { status: 500 });
  }
}

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getServerSession(authOptions);
    if (!session) return NextResponse.json({ error: "No autorizado" }, { status: 401 });

    const { id } = await params;
    const body = await request.json();
    const { status } = body;

    const existing = await prisma.invoice.findFirst({
      where: { id, userId: session.user.id },
    });

    if (!existing) {
      return NextResponse.json({ error: "Factura no encontrada" }, { status: 404 });
    }

    const invoice = await prisma.invoice.update({
      where: { id },
      data: { status },
    });
    revalidateTag("fetch", "invoices");
    return NextResponse.json({ data: invoice });
  } catch {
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

    const existing = await prisma.invoice.findFirst({
      where: { id, userId: session.user.id },
    });

    if (!existing) {
      return NextResponse.json({ error: "Factura no encontrada" }, { status: 404 });
    }

    if (existing.status === "PAID") {
      return NextResponse.json(
        { error: "No puedes eliminar una factura pagada" },
        { status: 400 }
      );
    }
    revalidateTag("fetch", "invoices");
    await prisma.invoice.delete({ where: { id } });
    return NextResponse.json({ message: "Factura eliminada" });
  } catch {
    return NextResponse.json({ error: "Error interno" }, { status: 500 });
  }
}