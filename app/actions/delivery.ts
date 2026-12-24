"use server";

import { revalidatePath } from "next/cache";
import { confirmDeliveryInStore } from "@/lib/delivery";
import { sendDeliveryNoticeIfNeeded } from "@/lib/delivery-notice";
import { updateStore } from "@/lib/db";
import { getSession, requireAdmin } from "@/lib/session";

function refresh() {
  revalidatePath("/", "layout");
}

export async function confirmCourierDeliveryAction(
  _prev: { error?: string; ok?: boolean } | null,
  formData: FormData,
) {
  let orderId = "";
  let error: string | undefined;

  await updateStore((store) => {
    const result = confirmDeliveryInStore(store, {
      deliveryNumber: String(formData.get("deliveryNumber") || ""),
      receiveCode: String(formData.get("receiveCode") || ""),
      deliveredBy: "courier",
      courierName: String(formData.get("courierName") || ""),
    });
    if (!result.ok) error = result.error;
    else orderId = result.orderId;
  });

  if (error) return { error };
  try {
    await sendDeliveryNoticeIfNeeded(orderId);
  } catch (noticeError) {
    console.error("[koyo] Delivery saved, but notice failed", noticeError);
  }
  refresh();
  return { ok: true };
}

export async function confirmAdminDeliveryAction(formData: FormData) {
  await requireAdmin();
  let orderId = "";
  await updateStore((store) => {
    const result = confirmDeliveryInStore(store, {
      deliveryNumber: String(formData.get("deliveryNumber") || ""),
      receiveCode: String(formData.get("receiveCode") || ""),
      deliveredBy: "admin",
      courierName: String(formData.get("courierName") || ""),
    });
    if (result.ok) orderId = result.orderId;
  });
  if (orderId) {
    try {
      await sendDeliveryNoticeIfNeeded(orderId);
    } catch (noticeError) {
      console.error("[koyo] Delivery saved, but notice failed", noticeError);
    }
  }
  refresh();
}

export async function confirmCustomerReceiptAction(formData: FormData) {
  const session = await getSession();
  if (!session) return;
  const orderId = String(formData.get("orderId") || "");
  let confirmedId = "";

  await updateStore((store) => {
    const order = store.orders.find((entry) => entry.id === orderId);
    if (!order || order.userId !== session.userId) return;
    if (order.paymentStatus !== "paid" || order.status === "cancelled") return;
    const now = new Date().toISOString();
    order.customerConfirmedAt = now;
    if (!order.deliveredAt && ["ready", "delivering", "completed"].includes(order.status)) {
      order.status = "completed";
      order.deliveredAt = now;
      order.deliveredBy = "customer";
      confirmedId = order.id;
    }
  });

  if (confirmedId) {
    try {
      await sendDeliveryNoticeIfNeeded(confirmedId);
    } catch (noticeError) {
      console.error("[koyo] Delivery saved, but notice failed", noticeError);
    }
  }
  refresh();
}

export async function reportDeliveryIssueAction(formData: FormData) {
  const session = await getSession();
  if (!session) return;
  const orderId = String(formData.get("orderId") || "");
  const issue = String(formData.get("issue") || "").trim();
  if (!issue) return;

  await updateStore((store) => {
    const order = store.orders.find((entry) => entry.id === orderId);
    if (!order || order.userId !== session.userId) return;
    order.deliveryIssue = issue.slice(0, 500);
    order.deliveryIssueAt = new Date().toISOString();
  });
  refresh();
}
