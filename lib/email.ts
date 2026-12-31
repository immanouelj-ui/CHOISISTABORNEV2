import { unstable_noStore as noStore } from "next/cache";
import { Resend } from "resend";
import { COMPANY, companyAddress } from "@/lib/company";
import { formatSiret } from "@/lib/business-id";
import { formatPrice } from "@/lib/types";
import { deliveryPlace, trackingUrl } from "@/lib/orders";
import { WITHDRAWAL_DAYS } from "@/lib/shipping";
import { WITHDRAWAL_NEXT_STEPS, WITHDRAWAL_STATEMENT, formatParisDate, formatParisDateTime, refundDeadline } from "@/lib/returns";

const escapeHtml = (value: string) =>
  value.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

const FROM_ADDRESS = process.env.RESEND_FROM_EMAIL || "CHOISISTABORNE <onboarding@resend.dev>";

function getClient() {
  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) return null;
  return new Resend(apiKey);
}

function emailLayout(bodyHtml: string) {
  return `
    <div style="font-family: -apple-system, Helvetica, Arial, sans-serif; max-width: 560px; margin: 0 auto; color: #121418;">
      <p style="font-size: 20px; color: #121418; margin: 0 0 20px;">
        <img src="https://www.choisistaborne.fr/images/misc/logo.png" width="32" height="32" alt="" style="vertical-align: middle; margin-right: 8px;" />choisista<strong>borne</strong>
      </p>
      ${bodyHtml}
      <p style="font-size: 13px; color: #6b7280; line-height: 1.6; margin-top: 28px;">
        Une question ? <a href="https://www.choisistaborne.fr/contact" style="color: #121418;">Contactez-nous</a> depuis le site.
      </p>
      <p style="margin-top: 24px; font-size: 11px; color: #9ca3af; line-height: 1.5;">
        Cet e-mail est envoyé automatiquement, merci de ne pas y répondre directement.
      </p>
    </div>
  `;
}

/** Renvoie true si Resend a accepté l'e-mail. Ne lève jamais d'erreur. */
async function send(input: { to: string; subject: string; html: string; replyTo?: string; attachments?: { filename: string; content: Buffer }[] }) {
  const client = getClient();
  if (!client) {
    console.warn(`RESEND_API_KEY is not configured — email "${input.subject}" skipped`);
    return false;
  }

  try {
    // Sans cela, Next garde en cache la réponse de Resend : un e-mail identique à un
    // précédent serait annoncé comme envoyé alors qu'il ne part pas.
    noStore();
    // Le SDK Resend renvoie ses erreurs au lieu de les lever.
    const { error } = await client.emails.send({
      from: FROM_ADDRESS,
      to: input.to,
      subject: input.subject,
      html: input.html,
      replyTo: input.replyTo,
      attachments: input.attachments,
    });
    if (error) console.error("EMAIL_SEND_ERROR", input.subject, error);
    return !error;
  } catch (error) {
    console.error("EMAIL_SEND_ERROR", input.subject, error);
    return false;
  }
}

export async function sendWelcomeEmail(input: { to: string; name: string }) {
  const firstName = input.name.trim().split(" ")[0] || "";
  const html = emailLayout(`
    <h1 style="font-size: 24px; font-weight: 500; margin: 12px 0 20px;">Bienvenue${firstName ? " " + escapeHtml(firstName) : ""} !</h1>
    <p style="font-size: 15px; line-height: 1.6;">
      Votre compte CHOISISTABORNE est bien créé. Vous pouvez désormais suivre vos commandes,
      retrouver votre panier d'une visite à l'autre et accéder plus rapidement à votre espace client.
    </p>
    <p style="margin: 28px 0;">
      <a href="https://www.choisistaborne.fr/produits" style="background: #121418; color: #ffffff; text-decoration: none; padding: 12px 24px; border-radius: 999px; font-size: 14px; font-weight: 600;">
        Découvrir les bornes de recharge
      </a>
    </p>
  `);

  await send({ to: input.to, subject: "Bienvenue chez CHOISISTABORNE", html });
}

export async function sendPasswordResetEmail(input: { to: string; url: string }) {
  const html = emailLayout(`
    <h1 style="font-size: 24px; font-weight: 500; margin: 12px 0 20px;">Choisissez un nouveau mot de passe</h1>
    <p style="font-size: 15px; line-height: 1.6;">
      Vous avez demandé à changer le mot de passe de votre compte CHOISISTABORNE.
      Ce lien est valable 1 heure et ne sert qu'une fois.
    </p>
    <p style="margin: 28px 0;">
      <a href="${escapeHtml(input.url)}" style="background: #121418; color: #ffffff; text-decoration: none; padding: 12px 24px; border-radius: 999px; font-size: 14px; font-weight: 600;">
        Choisir mon mot de passe
      </a>
    </p>
    <p style="font-size: 15px; line-height: 1.6;">
      Vous n'avez rien demandé ? Ignorez cet e-mail : votre mot de passe ne change pas.
    </p>
  `);

  await send({ to: input.to, subject: "Choisissez un nouveau mot de passe CHOISISTABORNE", html });
}

export async function sendPasswordChangedEmail(input: { to: string }) {
  const html = emailLayout(`
    <h1 style="font-size: 24px; font-weight: 500; margin: 12px 0 20px;">Votre mot de passe a été changé</h1>
    <p style="font-size: 15px; line-height: 1.6;">
      Le mot de passe de votre compte CHOISISTABORNE vient d'être modifié et vos autres appareils ont été déconnectés.
    </p>
    <p style="font-size: 15px; line-height: 1.6;">
      Ce n'était pas vous ? <a href="https://www.choisistaborne.fr/compte/mot-de-passe-oublie" style="color: #121418;">Choisissez tout de suite un autre mot de passe</a>.
    </p>
  `);

  await send({ to: input.to, subject: "Votre mot de passe CHOISISTABORNE a été changé", html });
}

export async function sendQuoteRequestConfirmationEmail(input: {
  to: string;
  firstName: string;
  productName?: string;
}) {
  const html = emailLayout(`
    <h1 style="font-size: 24px; font-weight: 500; margin: 12px 0 20px;">Votre demande a bien été reçue</h1>
    <p style="font-size: 15px; line-height: 1.6;">
      Bonjour ${escapeHtml(input.firstName)},
    </p>
    <p style="font-size: 15px; line-height: 1.6;">
      Nous avons bien reçu votre demande${input.productName ? ` concernant <strong>${escapeHtml(input.productName)}</strong>` : ""}.
      Un conseiller CHOISISTABORNE va l'étudier et vous recontactera prochainement, par téléphone ou par e-mail,
      pour affiner votre projet d'installation.
    </p>
    <p style="font-size: 15px; line-height: 1.6;">
      En attendant, vous pouvez continuer à consulter nos bornes de recharge et guides d'installation.
    </p>
    <p style="margin: 28px 0;">
      <a href="https://www.choisistaborne.fr/produits" style="background: #121418; color: #ffffff; text-decoration: none; padding: 12px 24px; border-radius: 999px; font-size: 14px; font-weight: 600;">
        Voir les bornes de recharge
      </a>
    </p>
  `);

  await send({ to: input.to, subject: "Votre demande de devis CHOISISTABORNE a bien été reçue", html });
}

/** Retour en stock, un e-mail par client. Renvoie le nombre d'e-mails acceptés, ou null si rien n'est parti. */
export async function sendBackInStockEmails(
  recipients: string[],
  product: { name: string; slug: string; priceTTC: number },
  idempotencyKey: string,
): Promise<number | null> {
  const client = getClient();
  if (!client) {
    console.warn("RESEND_API_KEY is not configured — back in stock emails skipped");
    return null;
  }
  const html = emailLayout(`
    <h1 style="font-size: 24px; font-weight: 500; margin: 12px 0 20px;">De nouveau en stock</h1>
    <p style="font-size: 15px; line-height: 1.6;">
      Bonjour, vous nous aviez demandé de vous prévenir : <strong>${escapeHtml(product.name)}</strong> est de nouveau disponible,
      au prix de ${formatPrice(product.priceTTC)} TTC.
    </p>
    <p style="margin: 28px 0;">
      <a href="https://www.choisistaborne.fr/produits/${encodeURIComponent(product.slug)}" style="display: inline-block; background: #121418; color: #ffffff; text-decoration: none; padding: 12px 24px; border-radius: 999px; font-size: 14px; font-weight: 600;">
        Voir le produit
      </a>
    </p>
    <p style="font-size: 14px; line-height: 1.6; color: #6b7280;">
      La quantité est limitée et cet e-mail ne réserve pas le produit. Votre adresse est maintenant effacée de la liste d'attente :
      vous ne recevrez pas d'autre message à ce sujet.
    </p>
  `);

  try {
    noStore(); // Même raison que dans send().
    const { data, error } = await client.batch.send(
      recipients.map((to) => ({
        from: FROM_ADDRESS,
        to,
        subject: `De nouveau en stock : ${product.name}`,
        html,
        replyTo: COMPANY.email || undefined,
      })),
      // Permissif : une adresse refusée ne bloque pas les autres clients.
      { idempotencyKey, batchValidation: "permissive" },
    );
    if (error || !data) {
      console.error("EMAIL_SEND_ERROR", "back in stock", error);
      return null;
    }
    if (data.errors?.length) console.error("EMAIL_SEND_ERROR", "back in stock", data.errors);
    return recipients.length - (data.errors?.length ?? 0);
  } catch (error) {
    console.error("EMAIL_SEND_ERROR", "back in stock", error);
    return null;
  }
}

type OrderForEmail = {
  orderNumber: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string | null;
  companyName: string | null;
  siret: string | null;
  shippingAddress: string;
  carrier: string | null;
  shippingCost: number;
  totalTTC: number;
  items: { productName: string; quantity: number; totalTTC: number }[];
};

function orderTable(order: OrderForEmail) {
  const row = (label: string, value: string, bold = false) =>
    `<tr style="${bold ? "font-weight: 700;" : ""}"><td style="padding: 8px 0; border-top: 1px solid #e5e7eb;">${label}</td><td style="padding: 8px 0; border-top: 1px solid #e5e7eb; text-align: right; white-space: nowrap;">${value}</td></tr>`;
  return `<table style="width: 100%; border-collapse: collapse; font-size: 14px; margin: 20px 0;">
    ${order.items.map((i) => row(`${escapeHtml(i.productName)} × ${i.quantity}`, formatPrice(i.totalTTC))).join("")}
    ${row("Livraison", order.shippingCost === 0 ? "Offerte" : formatPrice(order.shippingCost))}
    ${row("Total TTC", formatPrice(order.totalTTC), true)}
  </table>`;
}

export async function sendOrderConfirmationEmail(order: OrderForEmail, invoice: { number: string; pdf: Uint8Array } | null) {
  const seller = [COMPANY.legalName, companyAddress(), COMPANY.phone, COMPANY.email].filter(Boolean).map(escapeHtml).join(" · ");
  const html = emailLayout(`
    <h1 style="font-size: 24px; font-weight: 500; margin: 12px 0 20px;">Merci pour votre commande</h1>
    <p style="font-size: 15px; line-height: 1.6;">
      Bonjour ${escapeHtml(order.customerName)}, votre paiement est confirmé pour la commande <strong>${escapeHtml(order.orderNumber)}</strong>.${invoice ? ` Votre facture ${escapeHtml(invoice.number)} est jointe à cet e-mail.` : ""}
    </p>
    ${orderTable(order)}
    <p style="font-size: 15px; line-height: 1.6;"><strong>${escapeHtml(order.carrier || "Livraison")} :</strong> ${escapeHtml(order.shippingAddress)}</p>
    <p style="font-size: 14px; line-height: 1.6;">
      Vous disposez de ${WITHDRAWAL_DAYS} jours à compter de la réception pour vous rétracter. Les conditions et le formulaire
      sont dans nos <a href="https://www.choisistaborne.fr/cgv#droit-retractation" style="color: #121418;">conditions générales de vente</a>.
      Vous pouvez aussi le faire en ligne :
      <a href="https://www.choisistaborne.fr/retractation?commande=${encodeURIComponent(order.orderNumber)}" style="color: #121418; font-weight: 600;">renoncer au contrat ici</a>.
    </p>
    ${seller ? `<p style="font-size: 12px; color: #6b7280;">Vendeur : ${seller}</p>` : ""}
  `);
  await send({
    to: order.customerEmail,
    subject: `Commande ${order.orderNumber} confirmée`,
    html,
    attachments: invoice ? [{ filename: `facture-${invoice.number}.pdf`, content: Buffer.from(invoice.pdf) }] : undefined,
    replyTo: COMPANY.email || undefined,
  });
}

/** Numéro de suivi au client. Renvoie true si l'e-mail est parti. */
export async function sendShippingEmail(order: OrderForEmail, trackingNumbers: string[], isUpdate: boolean) {
  const several = trackingNumbers.length > 1;
  const html = emailLayout(`
    <h1 style="font-size: 24px; font-weight: 500; margin: 12px 0 20px;">${isUpdate ? "Le suivi de votre commande" : "Votre commande est expédiée"}</h1>
    <p style="font-size: 15px; line-height: 1.6;">
      Bonjour ${escapeHtml(order.customerName)}, ${isUpdate ? "voici le suivi à jour de" : "nous avons expédié"} votre commande <strong>${escapeHtml(order.orderNumber)}</strong>${several ? ` en ${trackingNumbers.length} colis` : ""} avec Chronopost.
    </p>
    ${trackingNumbers
      .map(
        (number) => `<p style="font-size: 15px; margin: 24px 0 12px;">Numéro de suivi : <strong>${escapeHtml(number)}</strong></p>
    <p style="margin: 0 0 24px;">
      <a href="${escapeHtml(trackingUrl(number))}" style="display: inline-block; background: #121418; color: #ffffff; text-decoration: none; padding: 12px 24px; border-radius: 999px; font-size: 14px; font-weight: 600;">
        Suivre mon colis
      </a>
    </p>`,
      )
      .join("")}
    <p style="font-size: 14px; line-height: 1.6; color: #6b7280;">Le suivi s'affiche une fois le colis pris en charge par Chronopost.</p>
    <p style="font-size: 15px; line-height: 1.6;"><strong>${escapeHtml(order.carrier || "Livraison")} :</strong> ${escapeHtml(deliveryPlace(order.shippingAddress))}</p>
    <p style="font-size: 15px; line-height: 1.6;">${order.items.map((i) => `${escapeHtml(i.productName)} × ${i.quantity}`).join("<br>")}</p>
  `);
  return send({
    to: order.customerEmail,
    subject: isUpdate ? `Suivi de votre commande ${order.orderNumber}` : `Commande ${order.orderNumber} expédiée`,
    html,
    replyTo: COMPANY.email || undefined,
  });
}

/** Demande d'avis Google, la même pour tous les clients. Renvoie true si l'e-mail est parti. */
export async function sendReviewRequestEmail(order: OrderForEmail, reviewUrl: string) {
  const html = emailLayout(`
    <h1 style="font-size: 24px; font-weight: 500; margin: 12px 0 20px;">Votre avis sur votre commande</h1>
    <p style="font-size: 15px; line-height: 1.6;">
      Bonjour ${escapeHtml(order.customerName)}, nous avons expédié votre commande <strong>${escapeHtml(order.orderNumber)}</strong> il y a quelques jours :
    </p>
    <p style="font-size: 15px; line-height: 1.6;">${order.items.map((i) => `${escapeHtml(i.productName)} × ${i.quantity}`).join("<br>")}</p>
    <p style="font-size: 15px; line-height: 1.6;">
      Si vous l'avez reçue, racontez votre expérience sur Google, avec ses points forts et ses points faibles. Votre avis aide les prochains clients à choisir et nous aide à progresser.
    </p>
    <p style="margin: 28px 0;">
      <a href="${escapeHtml(reviewUrl)}" style="display: inline-block; background: #121418; color: #ffffff; text-decoration: none; padding: 12px 24px; border-radius: 999px; font-size: 14px; font-weight: 600;">
        Donner mon avis sur Google
      </a>
    </p>
    <p style="font-size: 14px; line-height: 1.6;">
      La fiche Google est au nom de ${escapeHtml(COMPANY.legalName)}, la société qui gère la boutique ${escapeHtml(COMPANY.brand)}.
    </p>
    <p style="font-size: 14px; line-height: 1.6;">
      Colis non reçu ou problème avec le produit ? <a href="https://www.choisistaborne.fr/retours" style="color: #121418;">Signalez-le ici</a>, que vous laissiez un avis ou non.
    </p>
    <p style="font-size: 13px; line-height: 1.6; color: #6b7280;">Votre avis est libre et sans contrepartie. Nous ne vous enverrons pas de relance.</p>
  `);
  return send({
    to: order.customerEmail,
    subject: `Votre avis sur votre commande ${order.orderNumber}`,
    html,
    replyTo: COMPANY.email || undefined,
  });
}

/** Alertes internes, envoyées à ADMIN_NOTIFICATION_EMAIL. */
async function notifyAdmin(subject: string, bodyHtml: string, replyTo?: string) {
  const to = process.env.ADMIN_NOTIFICATION_EMAIL;
  if (!to) {
    console.warn(`ADMIN_NOTIFICATION_EMAIL is not configured — "${subject}" skipped`);
    return;
  }
  await send({ to, subject: subject.replace(/[\r\n]+/g, " "), html: bodyHtml, replyTo });
}

const fieldList = (fields: Record<string, string | undefined | null>) =>
  Object.entries(fields)
    .filter(([, value]) => value)
    .map(([label, value]) => `<p style="margin: 6px 0;"><strong>${label} :</strong> ${escapeHtml(value!).replace(/\n/g, "<br>")}</p>`)
    .join("");

export async function sendAdminOrderEmail(order: OrderForEmail, shortages: string[] = []) {
  await notifyAdmin(
    `${shortages.length > 0 ? "STOCK INSUFFISANT — " : ""}Nouvelle vente : ${formatPrice(order.totalTTC)} (${order.orderNumber})`,
    fieldList({
      "Stock insuffisant, à réapprovisionner ou à rembourser": shortages.join(", "),
      Client: order.customerName,
      Société: order.companyName && `${order.companyName}${order.siret ? ` (SIRET ${formatSiret(order.siret)})` : ""}`,
      "E-mail": order.customerEmail,
      Téléphone: order.customerPhone,
      "Mode de livraison": order.carrier,
      Livraison: order.shippingAddress,
    }) + orderTable(order),
    order.customerEmail,
  );
}

type ReturnForEmail = {
  reference: string;
  type: string;
  orderNumber: string;
  firstName: string;
  lastName: string;
  email: string;
  products: string | null;
  message: string | null;
  createdAt: Date;
};

/** Accusé de réception. Pour une rétractation, contenu, date et heure sont obligatoires (art. D. 221-5). */
export async function sendReturnAcknowledgementEmail(r: ReturnForEmail) {
  const withdrawal = r.type === "RETRACTATION";
  const p = (content: string) => `<p style="font-size: 15px; line-height: 1.6;">${content}</p>`;
  const html = emailLayout(`
    <h1 style="font-size: 24px; font-weight: 500; margin: 12px 0 20px;">${withdrawal ? "Accusé de réception de votre rétractation" : "Votre signalement a bien été reçu"}</h1>
    ${p(`Bonjour ${escapeHtml(r.firstName)}, nous avons bien reçu ${withdrawal ? "votre déclaration de rétractation" : "votre signalement"} le <strong>${formatParisDateTime(r.createdAt)}</strong>.`)}
    <div style="border: 1px solid #e5e7eb; border-radius: 12px; padding: 12px 18px; margin: 20px 0; font-size: 14px;">
      ${fieldList({
        Référence: r.reference,
        Déclaration: withdrawal ? WITHDRAWAL_STATEMENT : undefined,
        Nom: `${r.firstName} ${r.lastName}`,
        "E-mail": r.email,
        Commande: r.orderNumber,
        Produits: r.products || (withdrawal ? "Toute la commande" : undefined),
        Problème: r.message,
      })}
    </div>
    ${withdrawal ? WITHDRAWAL_NEXT_STEPS.map((step) => p(escapeHtml(step))).join("") : p("Gardez le produit et son emballage. Nous revenons vers vous pour la suite. Ne renvoyez rien avant notre réponse.")}
  `);
  return send({
    to: r.email,
    subject: `${withdrawal ? "Accusé de réception de votre rétractation" : "Votre signalement"} (${r.reference})`,
    html,
    replyTo: COMPANY.email || undefined,
  });
}

export async function sendAdminReturnEmail(r: ReturnForEmail, orderFound: boolean, ackSent: boolean) {
  const withdrawal = r.type === "RETRACTATION";
  await notifyAdmin(
    `${withdrawal ? "Rétractation" : "Problème produit"} : commande ${r.orderNumber} (${r.reference})`,
    fieldList({
      Client: `${r.firstName} ${r.lastName}`,
      "E-mail": r.email,
      Commande: `${r.orderNumber}${orderFound ? "" : " (numéro introuvable, à vérifier)"}`,
      Produits: r.products,
      Problème: r.message,
      "Reçu le": formatParisDateTime(r.createdAt),
      "À rembourser au plus tard le": withdrawal ? formatParisDate(refundDeadline(r.createdAt)) : undefined,
      Attention: ackSent ? undefined : "l'accusé de réception n'est pas parti, à envoyer toi-même au client",
    }) + `<p><a href="https://www.choisistaborne.fr/admin/retours">Ouvrir les retours</a></p>`,
    r.email,
  );
}

export async function sendAdminLeadEmail(lead: {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  postalCode?: string;
  city?: string;
  productName?: string;
  timeline?: string;
  comment?: string;
}) {
  await notifyAdmin(
    `Demande de devis à rappeler : ${lead.firstName} ${lead.lastName}`,
    fieldList({
      Nom: `${lead.firstName} ${lead.lastName}`,
      Téléphone: lead.phone,
      "E-mail": lead.email,
      Ville: [lead.postalCode, lead.city].filter(Boolean).join(" "),
      Produit: lead.productName,
      Délai: lead.timeline,
      Commentaire: lead.comment,
    }),
    lead.email,
  );
}

export async function sendAdminContactEmail(input: {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  subject: string;
  message: string;
}) {
  await notifyAdmin(
    `Message du site : ${input.subject || `${input.firstName} ${input.lastName}`}`,
    fieldList({
      Nom: `${input.firstName} ${input.lastName}`,
      "E-mail": input.email,
      Téléphone: input.phone,
      Sujet: input.subject,
      Message: input.message,
    }),
    input.email,
  );
}
