import type { Invoice } from "@prisma/client";
import { PDFDocument, StandardFonts, rgb, type PDFFont, type PDFPage } from "pdf-lib";
import { formatSiret, sirenOf } from "@/lib/business-id";
import { invoiceDataOf } from "@/lib/invoice";

const PAGE: [number, number] = [595.28, 841.89];
const MARGIN = 48;
const RIGHT = PAGE[0] - MARGIN;
/** Zone gardée libre en bas de chaque page pour les mentions du vendeur. */
const FOOTER = 92;
const INK = rgb(0.08, 0.09, 0.11);
const FOG = rgb(0.38, 0.4, 0.44);
const LINE = rgb(0.85, 0.85, 0.83);
const BLUE = rgb(0.137, 0.345, 0.902);

const LEGAL_WARRANTY = "Les biens vendus bénéficient de la garantie légale de conformité pendant deux ans à compter de leur livraison.";
/** Taux légal par défaut (art. L. 441-10 du Code de commerce). */
const B2B_TERMS =
  "En cas de retard de paiement : pénalités au taux de refinancement de la Banque centrale européenne majoré de 10 points de pourcentage, exigibles sans rappel, et indemnité forfaitaire de 40 € pour frais de recouvrement.";

const money = (value: number, digits = 2) =>
  `${value.toLocaleString("fr-FR", { minimumFractionDigits: 2, maximumFractionDigits: digits })} €`;
const day = (date: Date) => date.toLocaleDateString("fr-FR", { timeZone: "Europe/Paris" });

/** PDF reconstruit à l'identique à partir de la copie figée de la facture. */
export async function invoicePdf(invoice: Invoice): Promise<Uint8Array> {
  const data = invoiceDataOf(invoice);
  const { seller, buyer } = data;
  const doc = await PDFDocument.create();
  doc.setTitle(`Facture ${invoice.number}`);
  doc.setAuthor(seller.legalName);
  doc.setLanguage("fr-FR");
  doc.setCreationDate(invoice.issuedAt);
  doc.setModificationDate(invoice.issuedAt);
  const regular = await doc.embedFont(StandardFonts.Helvetica);
  const bold = await doc.embedFont(StandardFonts.HelveticaBold);

  // Ces polices ne couvrent que l'alphabet latin occidental : les autres signes perdent leur accent, ou sont retirés.
  const supported = new Set(regular.getCharacterSet());
  const safe = (text: string) =>
    [...text.replace(/[\u202f\u00a0\s]/g, " ").replace(/[ŁłĐđ]/g, (c) => ({ Ł: "L", ł: "l", Đ: "D", đ: "d" })[c]!)]
      .map((c) => (supported.has(c.codePointAt(0)!) ? c : [...c.normalize("NFD")].filter((d) => supported.has(d.codePointAt(0)!)).join("")))
      .join("");

  let page: PDFPage = doc.addPage(PAGE);
  let y = PAGE[1] - MARGIN;

  const write = (text: string, x: number, options: { font?: PDFFont; size?: number; color?: typeof INK; right?: boolean; at?: number } = {}) => {
    const { font = regular, size = 9.5, color = INK, right = false, at = y } = options;
    const content = safe(text);
    page.drawText(content, { x: right ? x - font.widthOfTextAtSize(content, size) : x, y: at, size, font, color });
  };
  const wrap = (text: string, width: number, font = regular, size = 9.5) => {
    const rows: string[] = [];
    let row = "";
    for (let word of safe(text).split(" ").filter(Boolean)) {
      if (row && font.widthOfTextAtSize(`${row} ${word}`, size) <= width) {
        row = `${row} ${word}`;
        continue;
      }
      if (row) rows.push(row);
      // Un mot plus large que la colonne est coupé, jamais débordant.
      while (font.widthOfTextAtSize(word, size) > width) {
        let cut = word.length - 1;
        while (cut > 1 && font.widthOfTextAtSize(word.slice(0, cut), size) > width) cut--;
        rows.push(word.slice(0, cut));
        word = word.slice(cut);
      }
      row = word;
    }
    if (row) rows.push(row);
    return rows;
  };
  const rule = (at: number) => page.drawLine({ start: { x: MARGIN, y: at }, end: { x: RIGHT, y: at }, thickness: 0.7, color: LINE });
  /** Nouvelle page si le bloc ne tient pas. Renvoie true si on a changé de page. */
  const need = (height: number) => {
    if (y - height >= FOOTER) return false;
    page = doc.addPage(PAGE);
    y = PAGE[1] - MARGIN;
    return true;
  };

  // En-tête
  write(seller.brand, MARGIN, { font: bold, size: 15, color: BLUE, at: y - 12 });
  write("Facture", RIGHT, { font: bold, size: 20, right: true, at: y - 14 });
  y -= 36;
  const facts: [string, string][] = [
    ["N°", invoice.number],
    ["Émise le", day(invoice.issuedAt)],
    ["Vente et paiement le", day(new Date(data.paidAt))],
    ["Commande", data.orderNumber],
    ...(data.purchaseOrder ? [["Votre bon de commande", data.purchaseOrder] as [string, string]] : []),
  ];
  const sellerRows = [
    `${seller.legalName}, ${seller.legalForm}`,
    ...wrap(seller.address, 230),
    `SIRET ${seller.siret}`,
    seller.registration,
    `TVA ${seller.vatNumber}`,
  ];
  sellerRows.forEach((row, i) => write(row, MARGIN, { font: i === 0 ? bold : regular, at: y - i * 13 }));
  let factY = y;
  for (const [label, value] of facts) {
    const rows = wrap(value, 130, bold);
    write(label, 400, { color: FOG, right: true, at: factY });
    rows.forEach((row, i) => write(row, RIGHT, { font: bold, right: true, at: factY - i * 13 }));
    factY -= rows.length * 13;
  }
  y = Math.min(y - sellerRows.length * 13, factY) - 18;

  // Client et livraison
  const half = (RIGHT - MARGIN - 24) / 2;
  const buyerRows = [
    ...wrap(buyer.companyName || buyer.name, half, bold),
    ...(buyer.companyName ? wrap(`À l'attention de ${buyer.name}`, half) : []),
    ...wrap(buyer.billingAddress, half),
    ...(buyer.siret ? [`SIREN ${formatSiren(buyer.siret)}`, `SIRET ${formatSiret(buyer.siret)}`] : []),
    ...(buyer.vatNumber ? [`TVA ${buyer.vatNumber}`] : []),
  ];
  const boldRows = wrap(buyer.companyName || buyer.name, half, bold).length;
  const deliveryRows = [...(data.carrier ? wrap(data.carrier, half) : []), ...wrap(data.deliveryAddress, half)];
  const deliveryX = MARGIN + half + 24;
  write("Facturé à", MARGIN, { color: FOG, size: 8.5 });
  write("Livré à", deliveryX, { color: FOG, size: 8.5 });
  y -= 14;
  buyerRows.forEach((row, i) => write(row, MARGIN, { font: i < boldRows ? bold : regular, at: y - i * 13 }));
  deliveryRows.forEach((row, i) => write(row, deliveryX, { at: y - i * 13 }));
  y -= Math.max(buyerRows.length, deliveryRows.length) * 13 + 16;

  // Lignes
  const columns = { quantity: 318, unit: 396, vat: 436, total: RIGHT };
  const tableHead = () => {
    const head = { color: FOG, size: 8.5 };
    write("Désignation", MARGIN, head);
    write("Qté", columns.quantity, { ...head, right: true });
    write("Prix unitaire HT", columns.unit, { ...head, right: true });
    write("TVA", columns.vat, { ...head, right: true });
    write("Total HT", columns.total, { ...head, right: true });
    rule(y - 7);
    y -= 22;
  };
  tableHead();
  for (const item of data.lines) {
    const rows = wrap(item.name, 235);
    const height = rows.length * 13 + (item.sku ? 12 : 0) + 12;
    if (need(height)) tableHead();
    write(String(item.quantity), columns.quantity, { right: true });
    write(money(item.unitHT, 4), columns.unit, { right: true });
    write(`${item.vatRate.toLocaleString("fr-FR")} %`, columns.vat, { right: true });
    write(money(item.totalHT), columns.total, { right: true });
    rows.forEach((row, i) => write(row, MARGIN, { at: y - i * 13 }));
    y -= rows.length * 13;
    if (item.sku) {
      write(`Réf. ${item.sku}`, MARGIN, { size: 8, color: FOG });
      y -= 12;
    }
    rule(y + 4);
    y -= 12;
  }

  // Totaux
  need(data.vat.length * 16 + 70);
  y -= 4;
  const total = (label: string, value: number, strong = false) => {
    write(label, 436, { right: true, font: strong ? bold : regular, size: strong ? 11 : 9.5 });
    write(money(value), RIGHT, { right: true, font: strong ? bold : regular, size: strong ? 11 : 9.5 });
    y -= 16;
  };
  total("Total HT", data.totalHT);
  for (const { rate, baseHT, amount } of data.vat) total(`TVA ${rate.toLocaleString("fr-FR")} % sur ${money(baseHT)}`, amount);
  y -= 2;
  total("Total TTC", data.totalTTC, true);
  write(`Payé en ligne le ${day(new Date(data.paidAt))}. Reste à payer : ${money(0)}`, RIGHT, { right: true, color: FOG });
  y -= 30;

  // Mentions
  const terms = [
    "Nature de l'opération : livraison de biens.",
    "Escompte pour paiement anticipé : néant.",
    ...(buyer.isB2B ? [B2B_TERMS] : [LEGAL_WARRANTY]),
  ].flatMap((text) => wrap(text, RIGHT - MARGIN, regular, 8.5));
  need(terms.length * 12);
  for (const row of terms) {
    write(row, MARGIN, { size: 8.5, color: FOG });
    y -= 12;
  }

  // Pied de page
  const pages = doc.getPages();
  pages.forEach((current, index) => {
    page = current;
    rule(62);
    const footer = `${seller.legalName}, ${seller.legalForm}, ${seller.address}`;
    write(footer, MARGIN, { size: 7.5, color: FOG, at: 48 });
    write([seller.registration, seller.phone, seller.email].join(" · "), MARGIN, { size: 7.5, color: FOG, at: 37 });
    write(`${invoice.number} · page ${index + 1}/${pages.length}`, RIGHT, { size: 7.5, color: FOG, right: true, at: 37 });
  });

  return doc.save();
}

const formatSiren = (siret: string) => sirenOf(siret).replace(/^(\d{3})(\d{3})(\d{3})$/, "$1 $2 $3");
