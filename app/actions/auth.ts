"use server";

import bcrypt from "bcryptjs";
import { redirect } from "next/navigation";
import { getStore, publicUser, updateStore } from "@/lib/db";
import { clearSession, createSession, getSession } from "@/lib/session";
import type { Role } from "@/lib/types";

function normalizeEmail(email: string) {
  return email.trim().toLowerCase();
}

export async function loginAction(formData: FormData) {
  const email = normalizeEmail(String(formData.get("email") || ""));
  const password = String(formData.get("password") || "");
  const intent = String(formData.get("intent") || "customer") as Role | "customer";
  const next = String(formData.get("next") || (intent === "admin" ? "/admin" : "/account"));

  const store = await getStore();
  const user = store.users.find((entry) => entry.email === email);
  if (!user?.passwordHash) {
    return { error: "invalid" };
  }

  const ok = await bcrypt.compare(password, user.passwordHash);
  if (!ok) return { error: "invalid" };
  if (intent === "admin" && user.role !== "admin") {
    return { error: "admin" };
  }

  await createSession({
    userId: user.id,
    role: user.role,
    email: user.email,
    name: user.name,
  });
  redirect(next);
}

export async function registerAction(formData: FormData) {
  const name = String(formData.get("name") || "").trim();
  const email = normalizeEmail(String(formData.get("email") || ""));
  const password = String(formData.get("password") || "");
  const phone = String(formData.get("phone") || "").trim();

  if (name.length < 2 || !email.includes("@") || password.length < 8) {
    return { error: "invalid" };
  }

  const passwordHash = await bcrypt.hash(password, 10);
  let createdId = "";

  try {
    await updateStore((store) => {
      if (store.users.some((user) => user.email === email)) {
        throw new Error("exists");
      }
      createdId = crypto.randomUUID();
      store.users.push({
        id: createdId,
        name,
        email,
        passwordHash,
        role: "customer",
        phone,
        address: "",
        postalCode: "",
        city: "Göteborg",
        loyaltyBalance: 0,
        image: null,
        googleId: null,
        createdAt: new Date().toISOString(),
      });
    });
  } catch {
    return { error: "exists" };
  }

  await createSession({
    userId: createdId,
    role: "customer",
    email,
    name,
  });
  redirect("/account");
}

export async function logoutAction() {
  await clearSession();
  redirect("/");
}

export async function updateProfileAction(formData: FormData) {
  const session = await getSession();
  if (!session) return { error: "auth" as const };

  const name = String(formData.get("name") || "").trim();
  const email = normalizeEmail(String(formData.get("email") || ""));
  const phone = String(formData.get("phone") || "").trim();
  const address = String(formData.get("address") || "").trim();
  const postalCode = String(formData.get("postalCode") || "").trim();
  const city = String(formData.get("city") || "").trim();
  const currentPassword = String(formData.get("currentPassword") || "");
  const newPassword = String(formData.get("newPassword") || "");

  if (name.length < 2 || !email.includes("@")) {
    return { error: "invalid" as const };
  }

  const store = await getStore();
  const current = store.users.find((entry) => entry.id === session.userId);
  if (!current) return { error: "auth" as const };

  if (store.users.some((user) => user.email === email && user.id !== current.id)) {
    return { error: "exists" as const };
  }

  let passwordHash = current.passwordHash;
  if (newPassword) {
    if (newPassword.length < 8) return { error: "password" as const };
    if (current.passwordHash) {
      const ok = await bcrypt.compare(currentPassword, current.passwordHash);
      if (!ok) return { error: "password" as const };
    }
    passwordHash = await bcrypt.hash(newPassword, 10);
  }

  await updateStore((data) => {
    const user = data.users.find((entry) => entry.id === session.userId);
    if (!user) return;
    user.name = name;
    user.email = email;
    user.phone = phone;
    user.address = address;
    user.postalCode = postalCode;
    user.city = city || "Göteborg";
    user.passwordHash = passwordHash;
  });

  await createSession({
    userId: current.id,
    role: current.role,
    email,
    name,
  });

  return { ok: true as const };
}

export async function getCurrentUser() {
  const session = await getSession();
  if (!session) return null;
  const store = await getStore();
  const user = store.users.find((entry) => entry.id === session.userId);
  return user ? publicUser(user) : null;
}
