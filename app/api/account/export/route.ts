import { NextResponse } from "next/server";
import { getCurrentUser } from "@/app/actions/auth";
import { getStore } from "@/lib/db";

export async function GET() {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "auth" }, { status: 401 });
  const store = await getStore();
  const orders = store.orders.filter((order) => order.userId === user.id);
  return new NextResponse(
    JSON.stringify({ user, orders }, null, 2),
    {
      headers: {
        "Content-Type": "application/json; charset=utf-8",
        "Content-Disposition": 'attachment; filename="koyo-uppgifter.json"',
      },
    },
  );
}
