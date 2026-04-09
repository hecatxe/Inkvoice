import { Document, Page, Text, View, StyleSheet } from "@react-pdf/renderer";
import { Invoice, InvoiceItem, Client, User } from "@prisma/client";
import { formatDate } from "@/utils";

const ACCENT = "#6366f1";
const ACCENT_LIGHT = "#eef2ff";
const TEXT_DARK = "#18181b";
const TEXT_MUTED = "#71717a";
const BORDER = "#e4e4e7";
const WHITE = "#ffffff";


const styles = StyleSheet.create({
  page: {
    fontFamily: "Helvetica",
    fontSize: 10,
    color: TEXT_DARK,
    backgroundColor: WHITE,
    paddingTop: 0,
    paddingBottom: 40,
    paddingHorizontal: 0,
  },

  //Header
  header: {
    backgroundColor: ACCENT,
    paddingHorizontal: 48,
    paddingTop: 40,
    paddingBottom: 36,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
  },
  headerLeft: {
    flexDirection: "column",
    gap: 4,
  },
  companyName: {
    fontSize: 22,
    fontFamily: "Helvetica-Bold",
    color: WHITE,
    letterSpacing: 0.5,
  },
  companyDetails: {
    fontSize: 9,
    color: "#c7d2fe",
    marginTop: 2,
    lineHeight: 1.5,
  },
  headerRight: {
    alignItems: "flex-end",
    gap: 4,
  },
  invoiceLabel: {
    fontSize: 11,
    color: "#c7d2fe",
    letterSpacing: 2,
    textTransform: "uppercase",
  },
  invoiceNumber: {
    fontSize: 20,
    fontFamily: "Helvetica-Bold",
    color: WHITE,
  },

  //Status badge
  statusBadge: {
    marginTop: 6,
    paddingHorizontal: 10,
    paddingVertical: 3,
    backgroundColor: "#4f46e5",
    borderRadius: 20,
  },
  statusText: {
    fontSize: 8,
    color: WHITE,
    fontWeight: 600,
    letterSpacing: 1,
    textTransform: "uppercase",
  },

  //Body
  body: {
    paddingHorizontal: 48,
    paddingTop: 36,
  },

  //Dates fila
  datesRow: {
    flexDirection: "row",
    gap: 16,
    marginBottom: 32,
  },
  dateCard: {
    flex: 1,
    backgroundColor: ACCENT_LIGHT,
    borderRadius: 8,
    padding: 14,
  },
  dateLabel: {
    fontSize: 8,
    color: ACCENT,
    fontWeight: 600,
    letterSpacing: 1,
    textTransform: "uppercase",
    marginBottom: 4,
  },
  dateValue: {
    fontSize: 11,
    fontWeight: 600,
    color: TEXT_DARK,
  },

  //From / To
  partiesRow: {
    flexDirection: "row",
    gap: 24,
    marginBottom: 32,
  },
  partyBox: {
    flex: 1,
  },
  partyLabel: {
    fontSize: 8,
    color: TEXT_MUTED,
    fontWeight: 600,
    letterSpacing: 1,
    textTransform: "uppercase",
    marginBottom: 8,
    paddingBottom: 6,
    borderBottomWidth: 1,
    borderBottomColor: BORDER,
  },
  partyName: {
    fontSize: 11,
    fontWeight: 600,
    color: TEXT_DARK,
    marginBottom: 4,
  },
  partyDetail: {
    fontSize: 9,
    color: TEXT_MUTED,
    lineHeight: 1.6,
  },

  //Items tabla
  tableHeader: {
    flexDirection: "row",
    backgroundColor: ACCENT,
    borderRadius: 6,
    paddingHorizontal: 12,
    paddingVertical: 8,
    marginBottom: 2,
  },
  tableHeaderText: {
    fontSize: 8,
    fontWeight: 600,
    color: WHITE,
    letterSpacing: 0.5,
    textTransform: "uppercase",
  },
  tableRow: {
    flexDirection: "row",
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: BORDER,
  },
  tableRowAlt: {
    backgroundColor: "#fafafa",
  },
  colDescription: { flex: 4 },
  colQty: { flex: 1, textAlign: "right" },
  colPrice: { flex: 1.5, textAlign: "right" },
  colTotal: { flex: 1.5, textAlign: "right" },
  cellText: {
    fontSize: 9.5,
    color: TEXT_DARK,
  },
  cellMuted: {
    fontSize: 9.5,
    color: TEXT_MUTED,
  },

  //Total
  totalsContainer: {
    marginTop: 16,
    alignItems: "flex-end",
  },
  totalsBox: {
    width: 220,
  },
  totalRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingVertical: 5,
  },
  totalLabel: {
    fontSize: 9.5,
    color: TEXT_MUTED,
  },
  totalValue: {
    fontSize: 9.5,
    color: TEXT_DARK,
    fontWeight: 600,
  },
  totalDivider: {
    borderTopWidth: 1,
    borderTopColor: BORDER,
    marginVertical: 4,
  },
  grandTotalRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    backgroundColor: ACCENT,
    borderRadius: 6,
    paddingHorizontal: 12,
    paddingVertical: 10,
    marginTop: 4,
  },
  grandTotalLabel: {
    fontSize: 11,
    fontFamily: "Helvetica-Bold",
    color: WHITE,
  },
  grandTotalValue: {
    fontSize: 11,
    fontFamily: "Helvetica-Bold",
    color: WHITE,
  },

  //Notas
  notesBox: {
    marginTop: 32,
    backgroundColor: ACCENT_LIGHT,
    borderRadius: 8,
    padding: 14,
  },
  notesLabel: {
    fontSize: 8,
    color: ACCENT,
    fontWeight: 600,
    letterSpacing: 1,
    textTransform: "uppercase",
    marginBottom: 4,
  },
  notesText: {
    fontSize: 9.5,
    color: TEXT_DARK,
    lineHeight: 1.6,
  },

  //Footer
  footer: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: ACCENT,
    paddingHorizontal: 48,
    paddingVertical: 12,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  footerText: {
    fontSize: 8,
    color: "#c7d2fe",
  },
});

function formatCurrencyPDF(amount: number): string {
  return new Intl.NumberFormat("es-ES", {
    style: "currency",
    currency: "EUR",
  }).format(amount);
}

function getStatusLabel(status: string): string {
  const labels: Record<string, string> = {
    DRAFT: "Borrador",
    SENT: "Enviada",
    PAID: "Pagada",
    OVERDUE: "Vencida",
    CANCELLED: "Cancelada",
  };
  return labels[status] ?? status;
}

interface Props {
  invoice: Invoice & { items: InvoiceItem[]; client: Client };
  user: User;
}

export default function InvoicePDF({ invoice, user }: Props) {
  return (
    <Document>
      <Page size="A4" style={styles.page}>
        {/* Header */}
        <View style={styles.header}>
          <View style={styles.headerLeft}>
            <Text style={styles.companyName}>
              {user.companyName ?? user.name ?? "Mi Empresa"}
            </Text>
            {user.nif && (
              <Text style={styles.companyDetails}>NIF: {user.nif}</Text>
            )}
            {user.address && (
              <Text style={styles.companyDetails}>{user.address}</Text>
            )}
            {(user.city || user.zipCode) && (
              <Text style={styles.companyDetails}>
                {[user.zipCode, user.city].filter(Boolean).join(" ")}
              </Text>
            )}
            {user.email && (
              <Text style={styles.companyDetails}>{user.email}</Text>
            )}
            {user.phone && (
              <Text style={styles.companyDetails}>{user.phone}</Text>
            )}
          </View>
          <View style={styles.headerRight}>
            <Text style={styles.invoiceLabel}>Factura</Text>
            <Text style={styles.invoiceNumber}>{invoice.number}</Text>
            <View style={styles.statusBadge}>
              <Text style={styles.statusText}>
                {getStatusLabel(invoice.status)}
              </Text>
            </View>
          </View>
        </View>

        <View style={styles.body}>
          {/* Fechas */}
          <View style={styles.datesRow}>
            <View style={styles.dateCard}>
              <Text style={styles.dateLabel}>Fecha de emisión</Text>
              <Text style={styles.dateValue}>
                {formatDate(invoice.issueDate)}
              </Text>
            </View>
            <View style={styles.dateCard}>
              <Text style={styles.dateLabel}>Fecha de vencimiento</Text>
              <Text style={styles.dateValue}>
                {formatDate(invoice.dueDate)}
              </Text>
            </View>
          </View>

          {/* De / Para */}
          <View style={styles.partiesRow}>
            <View style={styles.partyBox}>
              <Text style={styles.partyLabel}>De</Text>
              <Text style={styles.partyName}>
                {user.companyName ?? user.name ?? "—"}
              </Text>
              {user.nif && (
                <Text style={styles.partyDetail}>NIF: {user.nif}</Text>
              )}
              {user.address && (
                <Text style={styles.partyDetail}>{user.address}</Text>
              )}
              {user.city && <Text style={styles.partyDetail}>{user.city}</Text>}
              {user.iban && (
                <Text style={styles.partyDetail}>IBAN: {user.iban}</Text>
              )}
            </View>
            <View style={styles.partyBox}>
              <Text style={styles.partyLabel}>Para</Text>
              <Text style={styles.partyName}>{invoice.client.name}</Text>
              {invoice.client.nif && (
                <Text style={styles.partyDetail}>
                  NIF: {invoice.client.nif}
                </Text>
              )}
              {invoice.client.address && (
                <Text style={styles.partyDetail}>{invoice.client.address}</Text>
              )}
              {invoice.client.city && (
                <Text style={styles.partyDetail}>{invoice.client.city}</Text>
              )}
              {invoice.client.email && (
                <Text style={styles.partyDetail}>{invoice.client.email}</Text>
              )}
            </View>
          </View>

          {/* Tabla de conceptos */}
          <View style={styles.tableHeader}>
            <Text style={[styles.tableHeaderText, styles.colDescription]}>
              Concepto
            </Text>
            <Text style={[styles.tableHeaderText, styles.colQty]}>Cant.</Text>
            <Text style={[styles.tableHeaderText, styles.colPrice]}>
              Precio
            </Text>
            <Text style={[styles.tableHeaderText, styles.colTotal]}>Total</Text>
          </View>

          {invoice.items
            .sort((a, b) => a.position - b.position)
            .map((item, index) => (
              <View
                key={item.id}
                style={[
                  styles.tableRow,
                  index % 2 === 1 ? styles.tableRowAlt : {},
                ]}
              >
                <Text style={[styles.cellText, styles.colDescription]}>
                  {item.description}
                </Text>
                <Text style={[styles.cellMuted, styles.colQty]}>
                  {item.quantity}
                </Text>
                <Text style={[styles.cellMuted, styles.colPrice]}>
                  {formatCurrencyPDF(item.unitPrice)}
                </Text>
                <Text style={[styles.cellText, styles.colTotal]}>
                  {formatCurrencyPDF(item.total)}
                </Text>
              </View>
            ))}

          {/* Total */}
          <View style={styles.totalsContainer}>
            <View style={styles.totalsBox}>
              <View style={styles.totalRow}>
                <Text style={styles.totalLabel}>Subtotal</Text>
                <Text style={styles.totalValue}>
                  {formatCurrencyPDF(invoice.subtotal)}
                </Text>
              </View>
              <View style={styles.totalRow}>
                <Text style={styles.totalLabel}>IVA ({invoice.taxRate}%)</Text>
                <Text style={styles.totalValue}>
                  {formatCurrencyPDF(invoice.taxAmount)}
                </Text>
              </View>
              <View style={styles.totalDivider} />
              <View style={styles.grandTotalRow}>
                <Text style={styles.grandTotalLabel}>Total</Text>
                <Text style={styles.grandTotalValue}>
                  {formatCurrencyPDF(invoice.total)}
                </Text>
              </View>
            </View>
          </View>

          {/* Notas */}
          {invoice.notes && (
            <View style={styles.notesBox}>
              <Text style={styles.notesLabel}>Notas</Text>
              <Text style={styles.notesText}>{invoice.notes}</Text>
            </View>
          )}
        </View>

        {/* Footer */}
        <View style={styles.footer} fixed>
          <Text style={styles.footerText}>{invoice.number}</Text>
          <Text style={styles.footerText}>{user.companyName ?? user.name}</Text>
          <Text style={styles.footerText}>inkvoice.app</Text>
        </View>
      </Page>
    </Document>
  );
}
