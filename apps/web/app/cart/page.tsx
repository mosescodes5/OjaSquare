"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { MinusIcon, PlusIcon, ShieldCheckIcon } from "@/components/icons";
import { Photo } from "@/components/Photo";
import { useCart } from "@/lib/cart";
import { useCatalog } from "@/lib/catalog";
import { naira } from "@/lib/format";
import { getSupabase } from "@/lib/supabase";

export default function CartPage() {
  const { cart, change, clear } = useCart();
  const { products } = useCatalog();
  const router = useRouter();
  const [msg, setMsg] = useState("");
  const [busy, setBusy] = useState(false);

  const lines = products.filter((p) => cart[p.id]).map((p) => ({ p, qty: cart[p.id] }));
  const byVendor = new Map<string, typeof lines>();
  for (const l of lines) byVendor.set(l.p.vendor, [...(byVendor.get(l.p.vendor) ?? []), l]);
  const total = lines.reduce((a, l) => a + l.p.priceKobo * l.qty, 0);
  const items = lines.reduce((a, l) => a + l.qty, 0);

  async function checkout() {
    setMsg("");
    const supabase = getSupabase();
    if (!supabase) return setMsg("Demo mode: checkout needs Supabase configured. No order was placed.");
    const { data: auth } = await supabase.auth.getUser();
    if (!auth.user) return router.push("/login");
    setBusy(true);
    const { data: c } = await supabase.from("carts").select("id").eq("user_id", auth.user.id).single();
    if (!c) { setBusy(false); return setMsg("Could not find your cart."); }
    await supabase.from("cart_items").delete().eq("cart_id", c.id);
    const ins = await supabase.from("cart_items").insert(lines.map((l) => ({ cart_id: c.id, product_id: l.p.id, qty: l.qty })));
    if (ins.error) { setBusy(false); return setMsg("These are demo products, not in the database yet, so checkout can't proceed."); }
    const { error } = await supabase.rpc("place_checkout");
    setBusy(false);
    if (error) return setMsg(error.message);
    clear();
    router.push("/orders");
  }

  return (
    <main className="mx-auto max-w-7xl px-4 py-6 md:px-6">
      <h1 className="text-3xl font-extrabold">Shopping cart <span className="text-base font-normal text-muted">({items} {items === 1 ? "item" : "items"})</span></h1>
      {lines.length === 0 ? (
        <div className="mt-6 rounded-3xl bg-white p-12 text-center shadow-sm">
          <p className="text-lg font-bold">Your cart is empty</p>
          <p className="mt-1 text-muted">Find something fresh from our vendors.</p>
          <Link href="/explore" className="mt-5 inline-block rounded-full bg-brand px-6 py-3 font-bold text-white transition hover:-translate-y-0.5">Start shopping</Link>
        </div>
      ) : (
        <div className="mt-6 grid gap-6 lg:grid-cols-[1fr_360px]">
          <div className="space-y-4">
            {[...byVendor.entries()].map(([vendor, vl]) => (
              <section key={vendor} className="animate-fade-up rounded-2xl bg-white p-5 shadow-sm">
                <div className="flex items-center gap-2"><ShieldCheckIcon width={26} height={26} /><div><p className="font-bold">{vendor}</p><p className="text-xs text-muted">{vl[0].p.market || "Online vendor"}</p></div></div>
                <ul className="mt-3 divide-y divide-black/5">
                  {vl.map(({ p, qty }) => (
                    <li key={p.id} className="flex items-center gap-4 py-4">
                      <Photo src={p.imageUrl} tone={p.tone} alt={p.name} className="h-20 w-20 shrink-0 rounded-xl" />
                      <div className="min-w-0 flex-1"><Link href={`/product/${p.id}`} className="font-semibold hover:text-brand">{p.name}</Link><p className="text-sm text-muted">{naira(p.priceKobo)} / {p.unit.replace("_", " ")}</p></div>
                      <div className="flex items-center gap-3 rounded-full bg-paper px-3 py-1.5">
                        <button aria-label="Decrease" onClick={() => change(p.id, -1, p.stock)} className="transition active:scale-75"><MinusIcon width={18} height={18} /></button>
                        <span key={qty} className="w-5 animate-pop text-center font-bold">{qty}</span>
                        <button aria-label="Increase" onClick={() => change(p.id, 1, p.stock)} className="transition active:scale-75"><PlusIcon width={18} height={18} /></button>
                      </div>
                      <p className="w-24 text-right font-bold">{naira(p.priceKobo * qty)}</p>
                    </li>
                  ))}
                </ul>
                <p className="text-right text-sm">Seller subtotal <b>{naira(vl.reduce((a, l) => a + l.p.priceKobo * l.qty, 0))}</b></p>
              </section>
            ))}
          </div>
          <aside className="h-fit rounded-2xl bg-white p-6 shadow-sm lg:sticky lg:top-44">
            <h2 className="text-lg font-extrabold">Order summary</h2>
            <dl className="mt-4 space-y-2 text-sm">
              <div className="flex justify-between"><dt className="text-muted">Items ({items})</dt><dd>{naira(total)}</dd></div>
              <div className="flex justify-between"><dt className="text-muted">Fulfilment</dt><dd>Self-pickup</dd></div>
              <div className="flex justify-between border-t border-black/5 pt-3 text-base font-extrabold"><dt>Total</dt><dd>{naira(total)}</dd></div>
            </dl>
            <p className="mt-3 text-xs text-muted">Each seller confirms availability and the final price. Any change needs your approval.</p>
            {msg && <p role="status" className="mt-3 rounded-xl bg-brand/10 p-3 text-sm text-brand">{msg}</p>}
            <button disabled={busy} onClick={checkout} className="mt-4 w-full rounded-full bg-brand py-3.5 font-bold text-white shadow-md transition hover:-translate-y-0.5 active:scale-95 disabled:opacity-60">{busy ? "Placing order..." : "Request order"}</button>
          </aside>
        </div>
      )}
    </main>
  );
}
