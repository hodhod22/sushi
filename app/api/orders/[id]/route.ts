import { NextResponse } from "next/server";
import { getCurrentUser } from "@/app/actions/auth";
import { getStore } from "@/lib/db";

export async function GET(
  _request: Request,
  context: { params: Promise<{ id: string }> },
) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "auth" }, { status: 401 });
  const { id } = await context.params;
  const store = await getStore();
  const order = store.orders.find((entry) => entry.id === id && entry.userId === user.id);
  if (!order) return NextResponse.json({ error: "missing" }, { status: 404 });
  return NextResponse.json({ order });
}
