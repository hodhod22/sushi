import { confirmDemoStripeAction } from "@/app/actions/order";
import { getCurrentUser } from "@/app/actions/auth";
import { stripeEnabled } from "@/lib/payments";
import { verifyAndSettlePayment } from "@/lib/settle-payment";
import { notFound, redirect } from "next/navigation";

export const instant = false;

export default async function StripeDemoPayPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  const { id } = await params;
  const settled = await verifyAndSettlePayment(id);
  if (settled.status === "missing") notFound();
  if (settled.order.userId !== user.id) notFound();
  if (settled.status === "paid") redirect(`/orders/${id}?confirmed=1`);
  if (stripeEnabled()) redirect(`/pay/return?order=${id}`);
  const order = settled.order;

  return (
    <div className="mx-auto max-w-md space-y-5 rounded-3xl border border-white/10 bg-panel p-6 text-center">
      <p className="text-sm text-gold">Stripe</p>
      <h1 className="font-display text-4xl">{order.total} kr</h1>
      <p className="text-sm text-muted">Demobetalning / Demo payment</p>
      <form action={confirmDemoStripeAction}>
        <input type="hidden" name="orderId" value={order.id} />
        <button className="rounded-full bg-gold px-5 py-3 text-ink">
          Pay
        </button>
      </form>
    </div>
  );
}
