import { Resend } from "resend";
import type { LoyaltyLot, Order, User } from "./types";

function mailEnabled() {
  return Boolean(process.env.RESEND_API_KEY);
}

function fromAddress() {
  return process.env.EMAIL_FROM || "Koyo <beth.t@example.com>";
}

async function sendMail(to: string, subject: string, text: string) {
  if (!mailEnabled()) {
    console.info(`[koyo] ${subject} -> ${to}\n${text}`);
    return { sent: false as const };
  }
  const resend = new Resend(process.env.RESEND_API_KEY);
  const { error } = await resend.emails.send({
    from: fromAddress(),
    to,
    subject,
    text,
  });
  if (error) {
    console.error("[koyo] mail failed", error);
    return { sent: false as const };
  }
  return { sent: true as const };
}

export async function sendSms(phone: string, text: string) {
  if (!phone) return { sent: false as const };
  const endpoint = process.env.SMS_WEBHOOK_URL;
  if (!endpoint) {
    console.info(`[koyo] SMS till ${phone}: ${text}`);
    return { sent: false as const };
  }
  try {
    const response = await fetch(endpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ to: phone, text }),
    });
    return { sent: response.ok };
  } catch (error) {
    console.error("[koyo] SMS failed", error);
    return { sent: false as const };
  }
}

export async function sendLoyaltyReminder(user: User, lot: LoyaltyLot) {
  const expires = new Date(lot.expiresAt).toLocaleDateString("sv-SE", {
    timeZone: "Europe/Stockholm",
  });
  return sendMail(
    user.email,
    "Din Koyo-rabatt går snart ut",
    [
      `Hej ${user.name},`,
      "",
      `Du har ${lot.amount} kr i Koyo-rabatt som går ut ${expires}.`,
      "Använd rabatten i kassan innan dess.",
      "",
      `Hi ${user.name},`,
      `You have ${lot.amount} SEK in Koyo reward that expires on ${expires}.`,
    ].join("\n"),
  );
}

export async function sendOrderStatusNotice(user: User, order: Order) {
  const delivering = order.status === "delivering";
  const pickupReady = order.status === "ready" && order.fulfillment === "pickup";
  if (!delivering && !pickupReady) return { sent: false as const };

  const text = delivering
    ? `Koyo: din order ${order.id} är ute för leverans. Leveransnummer ${order.deliveryNumber || "-"}.`
    : `Koyo: din order ${order.id} är klar för avhämtning på Järntorget 4.`;

  await sendSms(order.phone || user.phone, text);
  return sendMail(user.email, delivering ? "Ditt Koyo-bud är på väg" : "Din Koyo-order är klar", text);
}
