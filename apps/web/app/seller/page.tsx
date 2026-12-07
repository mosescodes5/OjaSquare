"use client";
import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { getSupabase } from "@/lib/supabase";
import { naira } from "@/lib/format";
import { normaliseNgPhone } from "@/lib/validation";
import { ImageUpload } from "@/components/ImageUpload";
import { Photo } from "@/components/Photo";

type Row = Record<string, any>;
const UNITS = ["kg", "g", "litre", "piece", "bag", "pack", "paint_bucket", "crate"];
const input = "w-full rounded-xl border border-black/10 bg-white px-3 py-2.5 text-sm outline-none focus:border-brand";
const btn = "rounded-xl bg-brand px-4 py-2.5 text-sm font-semibold text-white disabled:opacity-60";

export default function SellerPage() {
  const supabase = getSupabase();
  const [loading, setLoading] = useState(true);
  const [uid, setUid] = useState<string | null>(null);
  const [shop, setShop] = useState<Row | null>(null);
  const [markets, setMarkets] = useState<Row[]>([]);
  const [cats, setCats] = useState<Row[]>([]);
  const [products, setProducts] = useState<Row[]>([]);
  const [orders, setOrders] = useState<Row[]>([]);
  const [msg, setMsg] = useState("");
  const [newImage, setNewImage] = useState("");
  const [sub, setSub] = useState<Row | null>(null);
  const [plans, setPlans] = useState<Row[]>([]);
  const [planReqs, setPlanReqs] = useState<Row[]>([]);

  const load = useCallback(async () => {
    if (!supabase) return setLoading(false);
    const { data: a } = await supabase.auth.getUser();
    setUid(a.user?.id ?? null);
    if (!a.user) return setLoading(false);
    const { data: s } = await supabase.from("shops").select("*").eq("owner_id", a.user.id).maybeSingle();
    setShop(s);
    if (!s) {
      const { data: m } = await supabase.from("markets").select("id,name").eq("is_active", true);
      setMarkets(m ?? []);
    } else if (s.status === "approved") {
      const [p, o, c] = await Promise.all([
        supabase.from("products").select("*").eq("shop_id", s.id).order("created_at", { ascending: false }),
        supabase.from("orders").select("*, order_items(*)").eq("shop_id", s.id).order("created_at", { ascending: false }),
        supabase.from("product_categories").select("id,name"),
      ]);
      setProducts(p.data ?? []); setOrders(o.data ?? []); setCats(c.data ?? []);
      const [sb, pl, rq] = await Promise.all([
        supabase.from("subscriptions").select("*").eq("shop_id", s.id).maybeSingle(),
        supabase.from("plans").select("*").order("sort"),
        supabase.from("plan_requests").select("*").eq("shop_id", s.id).eq("status", "pending"),
      ]);
      setSub(sb.data); setPlans(pl.data ?? []); setPlanReqs(rq.data ?? []);
    }
    setLoading(false);
  }, [supabase]);
  useEffect(() => { load(); }, [load]);

  if (!supabase) return <Shell><p className="rounded-2xl bg-white p-6 text-muted">Supabase is not configured. Add your keys to .env.local to use the seller dashboard.</p></Shell>;
  if (loading) return <Shell><p className="text-muted">Loading...</p></Shell>;
  if (!uid) return <Shell><p className="mb-3 text-muted">Sign in to open your shop.</p><Link href="/login" className={btn}>Sign in or register</Link></Shell>;

  async function registerShop(f: FormData) {
    setMsg("");
    const name = String(f.get("name") ?? "").trim(), market = String(f.get("market") ?? "");
    if (name.length < 2) return setMsg("Enter a shop name.");
    const wa = normaliseNgPhone(String(f.get("whatsapp") ?? ""));
    if (!wa) return setMsg("Enter a valid WhatsApp number, e.g. 0803 123 4567.");
    const { error } = await supabase!.from("shops").insert({
      owner_id: uid, market_id: market || null, whatsapp_number: wa, name,
      stall_number: String(f.get("stall") ?? "").trim() || null,
      description: String(f.get("desc") ?? "").trim() || null,
    });
    if (error) return setMsg(error.message);
    load();
  }

  async function addProduct(f: FormData, form: HTMLFormElement) {
    setMsg("");
    const name = String(f.get("name") ?? "").trim();
    const price = Number(f.get("price")), stock = Number(f.get("stock"));
    if (name.length < 2) return setMsg("Enter a product name.");
    if (!(price >= 0) || !isFinite(price) || !(stock >= 0)) return setMsg("Enter a valid price and stock.");
    const { error } = await supabase!.from("products").insert({
      shop_id: shop!.id, name, unit: String(f.get("unit")),
      category_id: String(f.get("cat")) || null,
      price_kobo: Math.round(price * 100), stock_qty: stock, image_url: newImage || null,
    });
    if (error) return setMsg(error.message);
    form.reset(); setNewImage(""); load();
  }

  async function updateProduct(id: string, patch: Row) {
    const { error } = await supabase!.from("products").update(patch).eq("id", id);
    setMsg(error ? error.message : ""); load();
  }
  async function removeProduct(id: string) {
    if (!confirm("Delete this product?")) return;
    const { error } = await supabase!.from("products").delete().eq("id", id);
    setMsg(error ? error.message : ""); load();
  }
  async function requestPlan(planId: string) {
    setMsg("");
    const { error } = await supabase!.from("plan_requests").insert({ shop_id: shop!.id, plan_id: planId });
    setMsg(error ? error.message : ""); load();
  }
  async function setStatus(id: string, status: string) {
    const { error } = await supabase!.from("orders").update({ status }).eq("id", id);
    setMsg(error ? error.message : ""); load();
  }

  if (!shop) {
    return (
      <Shell>
        <h2 className="text-lg font-bold">Register your shop</h2>
        <form className="mt-3 space-y-3" onSubmit={(e) => { e.preventDefault(); registerShop(new FormData(e.currentTarget)); }}>
          <input name="name" className={input} placeholder="Shop name" />
          <input name="whatsapp" className={input} inputMode="tel" placeholder="WhatsApp number" />
          <p className="-mt-1 text-xs text-muted">Customers will see this number on your shop so they can message you.</p>
          <select name="market" className={input} defaultValue=""><option value="">I sell online (not in a physical market)</option>{markets.map((m) => <option key={m.id} value={m.id}>{m.name}</option>)}</select>
          <input name="stall" className={input} placeholder="Stall number" />
          <textarea name="desc" className={input} placeholder="What do you sell?" rows={3} />
          <button className={btn}>Submit for approval</button>
          <Msg text={msg} />
        </form>
      </Shell>
    );
  }
  if (shop.status !== "approved") {
    return <Shell><div className="rounded-2xl bg-white p-6 shadow-sm"><p className="font-bold">{shop.name}</p><p className="mt-1 text-muted">Status: <b>{shop.status}</b>. {shop.status === "pending" ? "Your shop is waiting for admin approval before it is published." : "Contact support."}</p>{shop.review_note && <p className="mt-2 text-sm text-red-600">Admin note: {shop.review_note}</p>}</div></Shell>;
  }

  const pending = orders.filter((o) => o.status === "requested").length;
  const low = products.filter((p) => Number(p.stock_qty) <= 5).length;
  const sales = orders.filter((o) => o.status === "completed").reduce((a, o) => a + Number(o.subtotal_kobo), 0);
  const activePlanId = sub && sub.status === "active" && (!sub.current_period_end || new Date(sub.current_period_end) > new Date()) ? sub.plan_id : "free";
  const plan = plans.find((x) => x.id === activePlanId);
  const limit: number | null = plan?.max_products ?? null;

  return (
    <Shell title={shop.name}>
      <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
        <Stat label="Pending orders" value={pending} /><Stat label="Total orders" value={orders.length} />
        <Stat label="Products" value={products.length} /><Stat label="Low stock" value={low} />
      </div>
      <p className="mt-2 text-xs text-muted">Completed sales: {naira(sales)} (before commission)</p>
      <Msg text={msg} />

      <div className="mt-4 rounded-2xl bg-white p-3 shadow-sm">
        <p className="text-sm font-semibold">Shop photos</p>
        <div className="mt-2 flex items-center gap-3">
          <Photo src={shop.logo_url} tone="#25A765" alt="Logo" className="h-12 w-12 rounded-xl" />
          <ImageUpload bucket="public-images" folder={uid ?? ""} label="Logo" onDone={(url) => supabase!.from("shops").update({ logo_url: url }).eq("id", shop.id).then(() => load())} />
          <Photo src={shop.cover_url} tone="#167C45" alt="Cover" className="h-12 w-20 rounded-xl" />
          <ImageUpload bucket="public-images" folder={uid ?? ""} label="Cover" onDone={(url) => supabase!.from("shops").update({ cover_url: url }).eq("id", shop.id).then(() => load())} />
        </div>
      </div>
      <div className="mt-4 rounded-2xl bg-white p-4 shadow-sm">
        <div className="flex items-center justify-between"><p className="font-bold">Your plan: {plan?.name ?? "Free"}</p>
          {sub?.current_period_end && <p className="text-xs text-muted">Renews by {new Date(sub.current_period_end).toLocaleDateString("en-NG")}</p>}</div>
        <p className="mt-1 text-sm text-muted">{products.length} of {limit ?? "unlimited"} products used</p>
        {limit && <div className="mt-2 h-2 overflow-hidden rounded-full bg-black/10"><div className="h-full rounded-full bg-brand transition-all duration-700" style={{ width: `${Math.min(100, (products.length / limit) * 100)}%` }} /></div>}
        <div className="mt-3 flex flex-wrap items-center gap-2">
          {planReqs.length > 0 ? <p className="text-sm text-brand">Upgrade to {planReqs[0].plan_id} requested. We will confirm after payment.</p>
            : plans.filter((x) => x.price_kobo > (plan?.price_kobo ?? 0)).map((x) => <button key={x.id} className={btn} onClick={() => requestPlan(x.id)}>Request {x.name} · {naira(Number(x.price_kobo))}/mo</button>)}
          <Link href="/pricing" className="text-sm font-semibold text-brand">Compare plans</Link>
        </div>
      </div>
      <Link href="/seller/chat" className="mt-4 inline-block text-sm font-semibold text-brand">Open messages &rarr;</Link>
      <h2 className="mt-4 text-lg font-bold">Orders</h2>
      {orders.length === 0 && <p className="mt-2 text-sm text-muted">No orders yet.</p>}
      <ul className="mt-2 space-y-3">
        {orders.map((o) => (
          <li key={o.id} className="rounded-2xl bg-white p-4 shadow-sm">
            <div className="flex justify-between text-sm"><b>{o.order_no}</b><span className="text-brand">{String(o.status).replace("_", " ")}</span></div>
            <ul className="mt-1 text-sm text-muted">{o.order_items.map((i: Row) => <li key={i.id}>{i.qty} × {i.product_name} ({i.unit}) @ {naira(Number(i.unit_price_kobo))}</li>)}</ul>
            <p className="mt-1 text-sm">Total <b>{naira(Number(o.subtotal_kobo))}</b> <Link href={`/seller/chat/${o.customer_id}`} className="ml-2 text-xs font-semibold text-brand">Message customer</Link></p>
            <div className="mt-2 flex gap-2">
              {o.status === "requested" && <><button className={btn} onClick={() => setStatus(o.id, "seller_confirmed")}>Accept</button><button className="rounded-xl border border-red-300 px-4 py-2.5 text-sm text-red-600" onClick={() => setStatus(o.id, "cancelled")}>Reject</button></>}
              {o.status === "seller_confirmed" && <button className={btn} onClick={() => setStatus(o.id, "ready")}>Mark ready for pickup</button>}
              {o.status === "ready" && <Handover id={o.id} onDone={load} />}
            </div>
          </li>
        ))}
      </ul>

      <h2 className="mt-8 text-lg font-bold">Products</h2>
      <form className="mt-2 grid grid-cols-2 gap-2 rounded-2xl bg-white p-4 shadow-sm" onSubmit={(e) => { e.preventDefault(); addProduct(new FormData(e.currentTarget), e.currentTarget); }}>
        <input name="name" className={`${input} col-span-2`} placeholder="Product name" />
        <select name="cat" className={input} defaultValue=""><option value="">Category</option>{cats.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</select>
        <select name="unit" className={input}>{UNITS.map((u) => <option key={u} value={u}>{u.replace("_", " ")}</option>)}</select>
        <input name="price" type="number" min="0" step="any" className={input} placeholder="Price (₦)" />
        <input name="stock" type="number" min="0" step="any" className={input} placeholder="Stock" />
        <div className="col-span-2 flex items-center gap-3"><ImageUpload bucket="public-images" folder={uid ?? ""} label={newImage ? "Photo added. Change" : "Add photo"} onDone={setNewImage} />{newImage && <Photo src={newImage} tone="#c9a66b" alt="" className="h-10 w-10 rounded-lg" />}</div>
        <button className={`${btn} col-span-2`}>Add product</button>
      </form>
      <ul className="mt-3 space-y-2">
        {products.map((p) => (
          <li key={p.id} className="rounded-2xl bg-white p-3 shadow-sm">
            <p className="text-sm font-semibold">{p.name} <span className="font-normal text-muted">/ {String(p.unit).replace("_", " ")}</span></p>
            <div className="mt-2 flex items-center gap-3"><Photo src={p.image_url} tone="#c9a66b" alt="" className="h-14 w-14 rounded-xl" /><ImageUpload bucket="public-images" folder={uid ?? ""} label={p.image_url ? "Change photo" : "Add photo"} onDone={(url) => updateProduct(p.id, { image_url: url })} /></div>
            <div className="mt-2 grid grid-cols-2 gap-2">
              <label className="text-xs text-muted">Price (₦)<input key={p.price_kobo} type="number" min="0" step="any" defaultValue={Number(p.price_kobo) / 100} className={input}
                onBlur={(e) => { const v = Number(e.target.value); if (v >= 0 && Math.round(v * 100) !== Number(p.price_kobo)) updateProduct(p.id, { price_kobo: Math.round(v * 100) }); }} /></label>
              <label className="text-xs text-muted">Stock<input key={p.stock_qty} type="number" min="0" step="any" defaultValue={Number(p.stock_qty)} className={input}
                onBlur={(e) => { const v = Number(e.target.value); if (v >= 0 && v !== Number(p.stock_qty)) updateProduct(p.id, { stock_qty: v }); }} /></label>
            </div>
            <div className="mt-2 flex justify-between text-sm">
              <button className="font-medium text-brand" onClick={() => updateProduct(p.id, { is_available: !p.is_available })}>{p.is_available ? "Mark unavailable" : "Mark available"}</button>
              <button className="text-red-600" onClick={() => removeProduct(p.id)}>Delete</button>
            </div>
          </li>
        ))}
      </ul>
    </Shell>
  );
}

function Shell({ title = "Seller dashboard", children }: { title?: string; children: React.ReactNode }) {
  return (
    <main className="mx-auto min-h-screen max-w-5xl px-5 pb-16 pt-6">
      <Link href="/" className="text-sm font-medium text-brand">&larr; Back to marketplace</Link>
      <h1 className="mb-4 mt-3 text-2xl font-extrabold">{title}</h1>
      {children}
    </main>
  );
}
const Stat = ({ label, value }: { label: string; value: number }) => (
  <div className="rounded-2xl bg-white p-3 shadow-sm"><p className="text-xs text-muted">{label}</p><p className="text-2xl font-extrabold">{value}</p></div>
);
const Msg = ({ text }: { text: string }) => (text ? <p role="alert" className="mt-3 rounded-xl bg-red-50 p-3 text-sm text-red-700">{text}</p> : null);

function Handover({ id, onDone }: { id: string; onDone: () => void }) {
  const [pin, setPin] = useState("");
  const [err, setErr] = useState("");
  async function confirm() {
    setErr("");
    if (!/^\d{4}$/.test(pin)) return setErr("Enter the customer's 4-digit PIN.");
    const { data, error } = await getSupabase()!.rpc("complete_order", { p_order: id, p_pin: pin });
    if (error) return setErr(error.message);
    if (!data) return setErr("Wrong PIN. Ask the customer to check their order.");
    onDone();
  }
  return (
    <div className="w-full">
      <div className="flex gap-2">
        <input className={input} inputMode="numeric" maxLength={4} placeholder="Customer PIN" value={pin} onChange={(e) => setPin(e.target.value)} />
        <button className={btn} onClick={confirm}>Hand over</button>
      </div>
      {err && <p role="alert" className="mt-1 text-xs text-red-600">{err}</p>}
    </div>
  );
}
