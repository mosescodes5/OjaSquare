"use client";
import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { getSupabase } from "@/lib/supabase";
import { naira } from "@/lib/format";

type Row = Record<string, any>;
const STEPS = [
  { key: "requested", label: "Requested" },
  { key: "seller_confirmed", label: "Seller confirmed" },
  { key: "ready", label: "Ready for pickup" },
  { key: "completed", label: "Completed" },
];
const TABS = ["Active", "Completed", "Cancelled"] as const;

export default function OrdersPage() {
  const supabase = getSupabase();
  const [orders, setOrders] = useState<Row[]>([]);
  const [signedIn, setSignedIn] = useState(true);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState<(typeof TABS)[number]>("Active");
  const [msg, setMsg] = useState("");

  const load = useCallback(async () => {
    if (!supabase) return setLoading(false);
    const { data: a } = await supabase.auth.getUser();
    if (!a.user) { setSignedIn(false); return setLoading(false); }
    const { data } = await supabase
      .from("orders")
      .select("*, order_items(*), shops(name,stall_number,markets(name)), order_pins(pin)")
      .eq("customer_id", a.user.id)
      .order("created_at", { ascending: false });
    setOrders(data ?? []);
    setLoading(false);
  }, [supabase]);
  useEffect(() => { load(); }, [load]);

  async function cancel(id: string) {
    if (!confirm("Cancel this order?")) return;
    const { error } = await supabase!.from("orders").update({ status: "cancelled" }).eq("id", id);
    setMsg(error ? error.message : ""); load();
  }

  const shown = orders.filter((o) =>
    tab === "Active" ? !["completed", "cancelled"].includes(o.status) : o.status === tab.toLowerCase());

  return (
    <main className="mx-auto min-h-screen max-w-5xl px-5 pb-16 pt-6">
      <Link href="/" className="text-sm font-medium text-brand">&larr; Back to marketplace</Link>
      <h1 className="mb-3 mt-3 text-2xl font-extrabold">Your orders</h1>
      {!supabase ? <Note>Supabase is not configured, so there are no orders to show.</Note>
        : !signedIn ? <Note>Sign in to see your orders. <Link className="font-semibold text-brand" href="/login">Sign in</Link></Note>
        : loading ? <p className="text-muted">Loading...</p> : (
        <>
          <div className="flex gap-2">
            {TABS.map((t) => (
              <button key={t} onClick={() => setTab(t)} className={`rounded-full px-4 py-2 text-sm font-medium ${tab === t ? "bg-brand text-white" : "bg-white shadow-sm"}`}>{t}</button>
            ))}
          </div>
          {msg && <p role="alert" className="mt-3 rounded-xl bg-red-50 p-3 text-sm text-red-700">{msg}</p>}
          {shown.length === 0 && <Note>No {tab.toLowerCase()} orders.</Note>}
          <ul className="mt-4 space-y-4">
            {shown.map((o) => {
              const pin = Array.isArray(o.order_pins) ? o.order_pins[0]?.pin : o.order_pins?.pin;
              const idx = STEPS.findIndex((s) => s.key === o.status);
              return (
                <li key={o.id} className="rounded-2xl bg-white p-4 shadow-sm">
                  <div className="flex justify-between"><b>{o.order_no}</b><span className="text-xs text-muted">{new Date(o.created_at).toLocaleDateString("en-NG")}</span></div>
                  <p className="text-sm">{o.shops?.name} <span className="text-muted">· {o.shops?.markets?.name}{o.shops?.stall_number ? `, stall ${o.shops.stall_number}` : ""}</span></p>
                  <ul className="mt-2 text-sm text-muted">{o.order_items.map((i: Row) => <li key={i.id}>{i.qty} × {i.product_name} ({String(i.unit).replace("_", " ")}) · {naira(Number(i.unit_price_kobo))}</li>)}</ul>
                  <p className="mt-1 text-sm">Total <b>{naira(Number(o.subtotal_kobo))}</b> · Self-pickup</p>
                  {o.status === "cancelled" ? <p className="mt-3 text-sm font-medium text-red-600">Cancelled</p> : (
                    <ol className="mt-3 space-y-2">
                      {STEPS.map((s, i) => (
                        <li key={s.key} className="flex items-center gap-2 text-sm">
                          <span className={`h-3 w-3 rounded-full ${i <= idx ? "bg-brand" : "bg-black/15"}`} />
                          <span className={i <= idx ? "font-semibold" : "text-muted"}>{s.label}</span>
                        </li>
                      ))}
                    </ol>
                  )}
                  {pin && ["seller_confirmed", "ready"].includes(o.status) && (
                    <div className="mt-3 rounded-xl bg-brand/10 p-3 text-center">
                      <p className="text-xs text-muted">Pickup PIN. Give it to the seller only when you collect your goods.</p>
                      <p className="text-3xl font-extrabold tracking-[0.3em] text-brand">{pin}</p>
                    </div>
                  )}
                  {o.status === "requested" && <button onClick={() => cancel(o.id)} className="mt-3 text-sm font-medium text-red-600">Cancel order</button>}
                  <Link href={`/chat/${o.shop_id}?order=${o.id}`} className="mt-3 inline-block text-sm font-medium text-brand">Message seller or review changes</Link>
                </li>
              );
            })}
          </ul>
        </>
      )}
    </main>
  );
}
const Note = ({ children }: { children: React.ReactNode }) => <p className="mt-4 rounded-2xl bg-white p-6 text-center text-sm text-muted shadow-sm">{children}</p>;
