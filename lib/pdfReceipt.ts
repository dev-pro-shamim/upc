export interface OrderReceiptData {
  orderNumber: string;
  fullName: string;
  phone: string;
  email: string;
  brandName: string;
  amazonLink: string;
  packageName: string;
  productPrice: number;
  taxAmount: number;
  totalAmount: number;
  orderStatus: string;
  createdAt: string;
}

function escapePdfText(input: string): string {
  const bs = String.fromCharCode(92);
  return input
    .split(bs)
    .join(bs + bs)
    .split("(")
    .join(bs + "(")
    .split(")")
    .join(bs + ")");
}

export function buildOrderReceiptPdfBytes(order: OrderReceiptData): ArrayBuffer {
  const lines = [
    "BARCODE GLOBAL - OFFICIAL ORDER REQUEST RECEIPT",
    "Offline / Cash Settlement Confirmation (No Online Payment Processed)",
    "--------------------------------------------------------------------",
    `Order Reference: ${order.orderNumber}`,
    `Status:          ${order.orderStatus}`,
    `Date:            ${order.createdAt}`,
    "",
    "CLIENT & BRAND DETAILS",
    `Full Name:       ${order.fullName}`,
    `Brand Name:      ${order.brandName}`,
    `Email Address:   ${order.email}`,
    `Phone Number:    ${order.phone}`,
    `Amazon Link:     ${order.amazonLink}`,
    "",
    "PACKAGE & TAX BREAKDOWN",
    `Selected Pack:   ${order.packageName} (LIFETIME)`,
    `Product Price:   $${order.productPrice.toLocaleString()}`,
    `Fixed Tax:       $${order.taxAmount.toLocaleString()}`,
    `Total Amount:    $${order.totalAmount.toLocaleString()}`,
    "",
    "Notice: Independent UPC ordering desk. Not affiliated with GS1.",
  ];

  const nl = String.fromCharCode(10);
  const textOps = [
    "BT",
    "/F1 11 Tf",
    "50 740 Td",
    "16 TL",
    ...lines.map((line, idx) =>
      idx === 0 ? `(${escapePdfText(line)}) Tj` : `T* (${escapePdfText(line)}) Tj`
    ),
    "ET",
  ].join(nl);

  const objects = [
    "1 0 obj << /Type /Catalog /Pages 2 0 R >> endobj",
    "2 0 obj << /Type /Pages /Kids [3 0 R] /Count 1 >> endobj",
    "3 0 obj << /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Contents 4 0 R /Resources << /Font << /F1 5 0 R >> >> >> endobj",
    `4 0 obj << /Length ${textOps.length} >> stream${nl}${textOps}${nl}endstream endobj`,
    "5 0 obj << /Type /Font /Subtype /Type1 /BaseFont /Helvetica >> endobj",
  ];

  let pdf = `%PDF-1.4${nl}`;
  const offsets: number[] = [0];
  for (const obj of objects) {
    offsets.push(pdf.length);
    pdf += obj + nl;
  }
  const xrefStart = pdf.length;
  pdf += `xref${nl}0 ${objects.length + 1}${nl}`;
  pdf += `0000000000 65535 f ${nl}`;
  for (let i = 1; i <= objects.length; i++) {
    pdf += String(offsets[i]).padStart(10, "0") + ` 00000 n ${nl}`;
  }
  pdf += `trailer << /Size ${objects.length + 1} /Root 1 0 R >>${nl}startxref${nl}${xrefStart}${nl}%%EOF`;

  const encoded = new TextEncoder().encode(pdf);
  const buffer = new ArrayBuffer(encoded.byteLength);
  const output = new Uint8Array(buffer);
  for (let i = 0; i < encoded.length; i++) {
    output[i] = encoded[i];
  }
  return buffer;
}