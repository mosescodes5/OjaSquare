"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import { getSupabase } from "@/lib/supabase";
import { naira } from "@/lib/format";
import { ImageUpload } from "./ImageUpload";
import { Photo } from "./Photo";

type Row = Record<string, any>;
const input = "w-full rounded-xl border border-black/10 bg-white px-3 py-2.5 text-sm outline-none focus:border-brand";
const btn = "rounded-xl bg-brand px-4 py-2.5 text-sm font-semibold text-white disabled:opacity-60";
const unit = (u: string) => String(u).replace("_", " ");

export function ChatThread({ role, shopId, customerId, meId, initialOrder }: {
  role: "customer" | "seller"; shopId: string; customerId: string; meId: string; initialOrder?: string | null;
}) {
  const supabase = getSupabase()!;
  const [messages, setMessages] = useState<Row[]>([]);
  const [orders, setOrders] = useState<Row[]>([]);
  const [requests, setRequests] = useState<Row[]>([]);
  const [text, setText] = useState("");
  const [orderSel, setOrderSel] = useState(initialOrder ?? "");
  const [err, setErr] = useState("");
  const [signed, setSigned] = useState<Record<string, string>>({});
  const [rq, setRq] = useState({ order: "", item: "", price: "", qty: "", note: "" });
  const bottom = useRef<HTMLDivElement>(null);

  const load = useCallback(async () => {
    const [m, o] = await Promise.all([
      supabase.from("messages").select("*").eq("shop_id", shopId).eq("customer_id", customerId).order("created_at"),
      supabase.from("orders").select("id,order_no,status,order_items(id,product_name,unit,qty,unit_price_kobo)")
        .eq("shop_id", shopId).eq("customer_id", customerId).order("created_at", { ascending: false }),
    ]);
    setMessages(m.data ?? []);
    const paths = [...new Set((m.data ?? []).map((x: Row) => x.image_url).filter(Boolean))] as string[];
    if (paths.length) {
      const { data: urls } = await supabase.storage.from("chat-images").createSignedUrls(paths, 3600);
      setSigned(Object.fromEntries((urls ?? []).filter((u) => u.signedUrl).map((u) => [u.path as string, u.signedUrl])));
    }
    const os = o.data ?? [];
    setOrders(os);
    if (os.length) {
      const r = await supabase.from("order_change_requests").select("*").in("order_id", os.map((x: Row) => x.id)).order("created_at");
      setRequests(r.data ?? []);
    } else setRequests([]);
  }, [supabase, shopId, customerId]);

  useEffect(() => {
    load();
    const ch = supabase.channel(`chat-${shopId}-${customerId}`)
      .on("postgres_changes", { event: "*", schema: "public", table: "messages", filter: `customer_id=eq.${customerId}` }, () => load())
      .on("postgres_changes", { event: "*", schema: "public", table: "order_change_requests" }, () => load())
      .on("postgres_changes", { event: "*", schema: "public", table: "orders" }, () => load())
      .subscribe();
    return () => { supabase.removeChannel(ch); };
  }, [supabase, shopId, customerId, load]);
  useEffect(() => { bottom.current?.scrollIntoView({ behavior: "smooth" }); }, [messages.length]);

  const orderNo = (id: string) => orders.find((o) => o.id === id)?.order_no;
  const itemOf = (id: string) => orders.flatMap((o) => o.order_items).find((i: Row) => i.id === id);

  async function send() {
    setErr("");
    const body = text.trim();
    if (!body) return;
    if (body.length > 1000) return setErr("Messages can be up to 1000 characters.");
    const { error } = await supabase.from("messages").insert({ shop_id: shopId, customer_id: customerId, sender_id: meId, body, order_id: orderSel || null });
    if (error) return setErr(error.message);
    setText(""); load();
  }
  async function sendImage(path: string) {
    setErr("");
    const { error } = await supabase.from("messages").insert({ shop_id: shopId, customer_id: customerId, sender_id: meId, body: null, image_url: path, order_id: orderSel || null });
    if (error) return setErr(error.message);
    load();
  }
  async function respond(id: string, approve: boolean) {
    setErr("");
    const { error } = await supabase.rpc("respond_change_request", { p_id: id, p_approve: approve });
    if (error) setErr(error.message);
    load();
  }
  async function requestChange() {
    setErr("");
    const price = rq.price === "" ? null : Number(rq.price), qty = rq.qty === "" ? null : Number(rq.qty);
    if (!rq.order || !rq.item) return setErr("Choose an order and an item.");
    if (price === null && qty === null) return setErr("Enter a new price, a new quantity, or both.");
    if (price !== null && !(price >= 0)) return setErr("Enter a valid price.");
    if (qty !== null && !(qty > 0)) return setErr("Quantity must be more than zero.");
    const { error } = await supabase.from("order_change_requests").insert({
      order_id: rq.order, order_item_id: rq.item,
      proposed_price_kobo: price === null ? null : Math.round(price * 100), proposed_qty: qty, note: rq.note.trim() || null,
    });
    if (error) return setErr(error.message);
    setRq({ order: "", item: "", price: "", qty: "", note: "" }); load();
  }

  const editable = orders.filter((o) => ["requested", "seller_confirmed"].includes(o.status));
  const pickedOrder = editable.find((o) => o.id === rq.order);

  return (
    <div>
      {requests.length > 0 && (
        <ul className="mb-4 space-y-2">
          {requests.map((r) => {
            const it = itemOf(r.order_item_id);
            return (
              <li key={r.id} className="rounded-2xl border border-brand-accent/40 bg-white p-3 text-sm shadow-sm">
                <p className="font-semibold">{role === "customer" ? "Seller proposes a change" : "Your change request"} · {orderNo(r.order_id)}</p>
                <p>{it?.product_name} ({it ? unit(it.unit) : ""})</p>
                {r.proposed_price_kobo !== null && <p>Price: {naira(Number(r.old_price_kobo))} → <b>{naira(Number(r.proposed_price_kobo))}</b></p>}
                {r.proposed_qty !== null && <p>Quantity: {Number(r.old_qty)} → <b>{Number(r.proposed_qty)}</b></p>}
                {r.note && <p className="text-muted">&ldquo;{r.note}&rdquo;</p>}
                {r.status === "pending" && role === "customer" ? (
                  <div className="mt-2 flex gap-2">
                    <button className={btn} onClick={() => respond(r.id, true)}>Approve</button>
                    <button className="rounded-xl border border-black/15 px-4 py-2.5 text-sm font-semibold" onClick={() => respond(r.id, false)}>Decline</button>
                  </div>
                ) : <p className={`mt-1 text-xs font-semibold ${r.status === "approved" ? "text-brand" : r.status === "rejected" ? "text-red-600" : "text-muted"}`}>{r.status === "pending" ? "Waiting for the customer" : r.status}</p>}
              </li>
            );
          })}
        </ul>
      )}

      <div className="max-h-[50vh] min-h-[160px] space-y-2 overflow-y-auto rounded-2xl bg-black/[0.03] p-3">
        {messages.length === 0 && <p className="text-center text-sm text-muted">No messages yet. Say hello.</p>}
        {messages.map((m) => {
          const mine = m.sender_id === meId;
          return (
            <div key={m.id} className={`flex ${mine ? "justify-end" : "justify-start"}`}>
              <div className={`max-w-[80%] rounded-2xl px-3 py-2 text-sm ${mine ? "bg-brand text-white" : "bg-white shadow-sm"}`}>
                {m.order_id && <p className={`text-[10px] ${mine ? "text-white/70" : "text-muted"}`}>{orderNo(m.order_id)}</p>}
                {m.body}
                {m.image_url && signed[m.image_url] && <Photo src={signed[m.image_url]} tone="#999999" alt="Shared photo" className="mt-1 h-40 w-full rounded-xl" />}
                <p className={`mt-0.5 text-[10px] ${mine ? "text-white/70" : "text-muted"}`}>{new Date(m.created_at).toLocaleTimeString("en-NG", { hour: "2-digit", minute: "2-digit" })}</p>
              </div>
            </div>
          );
        })}
        <div ref={bottom} />
      </div>

      {err && <p role="alert" className="mt-2 rounded-xl bg-red-50 p-2 text-sm text-red-700">{err}</p>}
      <div className="mt-3 space-y-2">
        {orders.length > 0 && (
          <select className={input} value={orderSel} onChange={(e) => setOrderSel(e.target.value)} aria-label="About order">
            <option value="">General question (no order)</option>
            {orders.map((o) => <option key={o.id} value={o.id}>About {o.order_no}</option>)}
          </select>
        )}
        <div className="flex gap-2">
          <input className={input} value={text} maxLength={1000} onChange={(e) => setText(e.target.value)} onKeyDown={(e) => e.key === "Enter" && send()} placeholder="Ask about availability, price, quantity..." />
          <ImageUpload bucket="chat-images" folder={`${shopId}/${customerId}`} isPublic={false} label="Photo" onDone={sendImage} />
          <button className={btn} onClick={send}>Send</button>
        </div>
      </div>

      {role === "seller" && editable.length > 0 && (
        <section className="mt-6 rounded-2xl bg-white p-4 shadow-sm">
          <h2 className="font-bold">Request a price or quantity change</h2>
          <p className="text-xs text-muted">The customer must approve before anything changes.</p>
          <div className="mt-2 grid grid-cols-2 gap-2">
            <select className={`${input} col-span-2`} value={rq.order} onChange={(e) => setRq({ ...rq, order: e.target.value, item: "" })}><option value="">Choose order</option>{editable.map((o) => <option key={o.id} value={o.id}>{o.order_no}</option>)}</select>
            <select className={`${input} col-span-2`} value={rq.item} onChange={(e) => setRq({ ...rq, item: e.target.value })} disabled={!pickedOrder}><option value="">Choose item</option>{pickedOrder?.order_items.map((i: Row) => <option key={i.id} value={i.id}>{i.product_name} · {i.qty} × {naira(Number(i.unit_price_kobo))}</option>)}</select>
            <input className={input} type="number" min="0" step="any" placeholder="New price (₦)" value={rq.price} onChange={(e) => setRq({ ...rq, price: e.target.value })} />
            <input className={input} type="number" min="0" step="any" placeholder="New quantity" value={rq.qty} onChange={(e) => setRq({ ...rq, qty: e.target.value })} />
            <input className={`${input} col-span-2`} maxLength={300} placeholder="Reason (optional)" value={rq.note} onChange={(e) => setRq({ ...rq, note: e.target.value })} />
            <button className={`${btn} col-span-2`} onClick={requestChange}>Send request</button>
          </div>
        </section>
      )}
    </div>
  );
}
