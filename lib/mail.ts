import { Resend } from "resend";

export function mailEnabled() {
  return Boolean(process.env.RESEND_API_KEY);
}

function fromAddress() {
  return process.env.EMAIL_FROM || "Koyo <beth.t@example.com>";
}

export async function sendWelcomePassword(input: {
  to: string;
  name: string;
  password: string;
}) {
  if (!mailEnabled()) {
    console.info(
      `[koyo] Welcome password for ${input.to}: ${input.password} (RESEND_API_KEY saknas)`,
    );
    return { sent: false as const };
  }

  const resend = new Resend(process.env.RESEND_API_KEY);
  const { error } = await resend.emails.send({
    from: fromAddress(),
    to: input.to,
    subject: "Ditt Koyo-konto / Your Koyo account",
    text: [
      `Hej ${input.name},`,
      "",
      "Vi har skapat ett Koyo-konto med din Gmail.",
      `E-post: ${input.to}`,
      `Tillfälligt lösenord: ${input.password}`,
      "",
      "Logga in med e-post och lösenord och byt sedan till ditt eget lösenord under Profil.",
      "",
      `Hi ${input.name},`,
      "",
      "We created a Koyo account with your Gmail.",
      `Email: ${input.to}`,
      `Temporary password: ${input.password}`,
      "",
      "Sign in with email and password, then set your own password under Profile.",
    ].join("\n"),
    html: `
      <div style="font-family:Arial,sans-serif;line-height:1.5;color:#111">
        <h1>Koyo</h1>
        <p>Hej ${escapeHtml(input.name)},</p>
        <p>Vi har skapat ett konto med din Gmail. Du kan logga in med Google eller med e-post och lösenord.</p>
        <p><strong>E-post:</strong> ${escapeHtml(input.to)}<br/>
        <strong>Tillfälligt lösenord:</strong> ${escapeHtml(input.password)}</p>
        <p>Byt till ditt eget lösenord under Profil efter inloggning.</p>
        <hr/>
        <p>Hi ${escapeHtml(input.name)},</p>
        <p>We created an account with your Gmail. You can sign in with Google or with email and password.</p>
        <p><strong>Email:</strong> ${escapeHtml(input.to)}<br/>
        <strong>Temporary password:</strong> ${escapeHtml(input.password)}</p>
        <p>Set your own password under Profile after signing in.</p>
      </div>
    `,
  });

  if (error) {
    console.error("[koyo] Failed to send welcome email", error);
    return { sent: false as const };
  }

  return { sent: true as const };
}

function escapeHtml(value: string) {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

function formatReceiptSek(amount: number) {
  return new Intl.NumberFormat("sv-SE", {
    style: "currency",
    currency: "SEK",
    maximumFractionDigits: 0,
  }).format(amount);
}

export async function sendOrderReceipt(input: {
  to: string;
  name: string;
  orderId: string;
  createdAt: string;
  items: {
    name: { sv: string; en: string };
    quantity: number;
    price: number;
    complimentary?: boolean;
  }[];
  subtotal: number;
  deliveryFee: number;
  discount: number;
  total: number;
  paymentMethod: string;
  fulfillment: string;
  address: string;
  postalCode: string;
  city: string;
  orderUrl?: string;
}) {
  const when = new Date(input.createdAt).toLocaleString("sv-SE", {
    timeZone: "Europe/Stockholm",
  });
  const itemLines = input.items.map(
    (item) =>
      `${item.quantity} × ${item.name.sv} / ${item.name.en}${item.complimentary ? " (Gratis / Free)" : ""}  ${formatReceiptSek(item.price * item.quantity)}`,
  );
  const payment =
    input.paymentMethod === "swish" ? "Swish" : "Kort / Card";
  const fulfillment =
    input.fulfillment === "delivery"
      ? `Hemkörning / Delivery: ${input.address}, ${input.postalCode} ${input.city}`
      : "Avhämtning / Pickup";

  const text = [
    `Hej ${input.name},`,
    "",
    "Tack för din beställning hos Koyo. Här är ditt kvitto.",
    `Order: ${input.orderId}`,
    `Datum: ${when}`,
    `Betalning: ${payment}`,
    fulfillment,
    "",
    ...itemLines,
    "",
    `Delsumma: ${formatReceiptSek(input.subtotal)}`,
    input.deliveryFee ? `Hemkörning: ${formatReceiptSek(input.deliveryFee)}` : "",
    input.discount ? `Rabatt: -${formatReceiptSek(input.discount)}` : "",
    `Totalt: ${formatReceiptSek(input.total)}`,
    input.orderUrl ? `Se ordern: ${input.orderUrl}` : "",
    "",
    `Hi ${input.name},`,
    "",
    "Thank you for your Koyo order. Here is your receipt.",
    `Order: ${input.orderId}`,
    `Date: ${when}`,
    `Payment: ${payment}`,
    fulfillment,
    "",
    ...itemLines,
    "",
    `Subtotal: ${formatReceiptSek(input.subtotal)}`,
    input.deliveryFee ? `Delivery: ${formatReceiptSek(input.deliveryFee)}` : "",
    input.discount ? `Discount: -${formatReceiptSek(input.discount)}` : "",
    `Total: ${formatReceiptSek(input.total)}`,
    input.orderUrl ? `View order: ${input.orderUrl}` : "",
  ]
    .filter((line) => line !== "")
    .join("\n");

  const itemHtml = input.items
    .map(
      (item) =>
        `<tr><td>${item.quantity} × ${escapeHtml(item.name.sv)} / ${escapeHtml(item.name.en)}${item.complimentary ? " (Gratis / Free)" : ""}</td><td style="text-align:right">${escapeHtml(formatReceiptSek(item.price * item.quantity))}</td></tr>`,
    )
    .join("");

  if (!mailEnabled()) {
    console.info(`[koyo] Receipt for ${input.to} order ${input.orderId} (RESEND_API_KEY saknas)\n${text}`);
    return { sent: false as const };
  }

  const resend = new Resend(process.env.RESEND_API_KEY);
  const { error } = await resend.emails.send({
    from: fromAddress(),
    to: input.to,
    subject: `Kvitto ${input.orderId} / Receipt ${input.orderId}`,
    text,
    html: `
      <div style="font-family:Arial,sans-serif;line-height:1.5;color:#111">
        <h1>Koyo</h1>
        <p>Hej ${escapeHtml(input.name)}, tack för din beställning. Här är ditt kvitto.</p>
        <p><strong>Order:</strong> ${escapeHtml(input.orderId)}<br/>
        <strong>Datum:</strong> ${escapeHtml(when)}<br/>
        <strong>Betalning:</strong> ${escapeHtml(payment)}<br/>
        ${escapeHtml(fulfillment)}</p>
        <table style="width:100%;border-collapse:collapse">${itemHtml}</table>
        <p>Delsumma: ${escapeHtml(formatReceiptSek(input.subtotal))}<br/>
        ${input.deliveryFee ? `Hemkörning: ${escapeHtml(formatReceiptSek(input.deliveryFee))}<br/>` : ""}
        ${input.discount ? `Rabatt: -${escapeHtml(formatReceiptSek(input.discount))}<br/>` : ""}
        <strong>Totalt: ${escapeHtml(formatReceiptSek(input.total))}</strong></p>
        ${input.orderUrl ? `<p><a href="${escapeHtml(input.orderUrl)}">Se ordern / View order</a></p>` : ""}
        <hr/>
        <p>Hi ${escapeHtml(input.name)}, thank you for your order. Here is your receipt.</p>
      </div>
    `,
  });

  if (error) {
    console.error("[koyo] Failed to send receipt email", error);
    return { sent: false as const };
  }

  return { sent: true as const };
}

export async function sendDeliveryNotice(input: {
  to: string;
  name: string;
  orderId: string;
  deliveryNumber: string;
  deliveredAt: string;
  fulfillment: string;
  orderUrl?: string;
}) {
  const when = new Date(input.deliveredAt).toLocaleString("sv-SE", {
    timeZone: "Europe/Stockholm",
  });
  const kind =
    input.fulfillment === "delivery"
      ? "levererad / delivered"
      : "hämtad / picked up";
  const text = [
    `Hej ${input.name},`,
    "",
    `Din Koyo-beställning är ${kind}.`,
    `Order: ${input.orderId}`,
    `Leveransnummer: ${input.deliveryNumber}`,
    `Tid: ${when}`,
    input.orderUrl ? `Se ordern: ${input.orderUrl}` : "",
    "",
    `Hi ${input.name},`,
    "",
    `Your Koyo order is ${kind}.`,
    `Order: ${input.orderId}`,
    `Delivery number: ${input.deliveryNumber}`,
    `Time: ${when}`,
    input.orderUrl ? `View order: ${input.orderUrl}` : "",
  ]
    .filter(Boolean)
    .join("\n");

  if (!mailEnabled()) {
    console.info(
      `[koyo] Delivery notice for ${input.to} order ${input.orderId} (RESEND_API_KEY saknas)\n${text}`,
    );
    return { sent: false as const };
  }

  const resend = new Resend(process.env.RESEND_API_KEY);
  const { error } = await resend.emails.send({
    from: fromAddress(),
    to: input.to,
    subject: `Levererad ${input.orderId} / Delivered ${input.orderId}`,
    text,
    html: `
      <div style="font-family:Arial,sans-serif;line-height:1.5;color:#111">
        <h1>Koyo</h1>
        <p>Hej ${escapeHtml(input.name)}, din beställning är ${escapeHtml(kind)}.</p>
        <p><strong>Order:</strong> ${escapeHtml(input.orderId)}<br/>
        <strong>Leveransnummer:</strong> ${escapeHtml(input.deliveryNumber)}<br/>
        <strong>Tid:</strong> ${escapeHtml(when)}</p>
        ${input.orderUrl ? `<p><a href="${escapeHtml(input.orderUrl)}">Se ordern / View order</a></p>` : ""}
        <hr/>
        <p>Hi ${escapeHtml(input.name)}, your order is ${escapeHtml(kind)}.</p>
      </div>
    `,
  });

  if (error) {
    console.error("[koyo] Failed to send delivery notice", error);
    return { sent: false as const };
  }

  return { sent: true as const };
}
