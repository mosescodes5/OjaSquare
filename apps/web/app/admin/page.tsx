"use client";
import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { getSupabase } from "@/lib/supabase";
import { naira } from "@/lib/format";
import { ImageUpload } from "@/components/ImageUpload";

type Row = Record<string, any>;
const TABS = ["Overview", "Sellers", "Markets", "Users", "Orders", "Plans", "Issues", "Audit"] as const;
type Tab = (typeof TABS)[number];
const input = "w-full rounded-xl border border-black/10 bg-white px-3 py-2.5 text-sm outline-none focus:border-brand";
const btn = "rounded-lg bg-brand px-3 py-2 text-xs font-semibold text-white";
const ghost = "rounded-lg border border-black/15 px-3 py-2 text-xs font-semibold";

export default function AdminPage() {
  const supabase = getSupabase();
  const [state, setState] = useState<"loading" | "nokeys" | "anon" | "denied" | "ok">("loading");
  const [tab, setTab] = useState<Tab>("Overview");
  const [data, setData] = useState<Row>({});
  const [msg, setMsg] = useState("");
  const [adminId, setAdminId] = useState("");

  useEffect(() => {
    (async () => {
      if (!supabase) return setState("nokeys");
      const { data: a } = await supabase.auth.getUser();
      if (!a.user) return setState("anon");
      const { data: r } = await supabase.from("user_roles").select("role").eq("user_id", a.user.id).eq("role", "admin");
      setAdminId(a.user.id);
      setState(r && r.length ? "ok" : "denied");
    })();
  }, [supabase]);

  const load = useCallback(async () => {
    if (!supabase || state !== "ok") return;
    const count = async (t: string, f?: (q: any) => any) => {
      let q: any = supabase.from(t).select("*", { count: "exact", head: true });
      if (f) q = f(q);
      return (await q).count ?? 0;
    };
    if (tab === "Overview") {
      const [customers, pendingShops, activeShops, products, orders, done, cancelled, ov] = await Promise.all([
        count("user_profiles"), count("shops", (q) => q.eq("status", "pending")), count("shops", (q) => q.eq("status", "approved")),
        count("products"), count("orders"), count("orders", (q) => q.eq("status", "completed")), count("orders", (q) => q.eq("status", "cancelled")),
        supabase.from("orders").select("subtotal_kobo").eq("status", "completed").limit(5000),
      ]);
      const value = (ov.data ?? []).reduce((a: number, o: Row) => a + Number(o.subtotal_kobo), 0);
      setData({ customers, pendingShops, activeShops, products, orders, done, cancelled, value });
    } else if (tab === "Sellers") {
      const { data: shops } = await supabase.from("shops").select("*, markets(name)").order("created_at", { ascending: false });
      const ids = [...new Set((shops ?? []).map((s) => s.owner_id))];
      const { data: owners } = await supabase.from("user_profiles").select("id,first_name,last_name,phone").in("id", ids);
      const map = new Map((owners ?? []).map((o) => [o.id, o]));
      setData({ rows: (shops ?? []).map((s) => ({ ...s, owner: map.get(s.owner_id) })) });
    } else if (tab === "Markets") {
      const { data: rows } = await supabase.from("markets").select("*").order("name");
      setData({ rows: rows ?? [] });
    } else if (tab === "Users") {
      const { data: rows } = await supabase.from("user_profiles").select("*").order("created_at", { ascending: false }).limit(200);
      setData({ rows: rows ?? [] });
    } else if (tab === "Orders") {
      const { data: rows } = await supabase.from("orders").select("*, shops(name)").order("created_at", { ascending: false }).limit(100);
      setData({ rows: rows ?? [] });
    } else if (tab === "Plans") {
      const [rq, sb, pl] = await Promise.all([
        supabase.from("plan_requests").select("*, shops(name)").eq("status", "pending").order("created_at"),
        supabase.from("subscriptions").select("*, shops(name)").order("created_at", { ascending: false }),
        supabase.from("plans").select("*").order("sort"),
      ]);
      setData({ requests: rq.data ?? [], subs: sb.data ?? [], plans: pl.data ?? [] });
    } else if (tab === "Issues") {
      const { data: rows } = await supabase.from("issue_reports").select("*").order("created_at", { ascending: false }).limit(100);
      setData({ rows: rows ?? [] });
    } else {
      const { data: rows } = await supabase.from("audit_logs").select("*").order("created_at", { ascending: false }).limit(100);
      setData({ rows: rows ?? [] });
    }
  }, [supabase, state, tab]);
  useEffect(() => { setData({}); load(); }, [load]);

  async function run(p: PromiseLike<{ error: { message: string } | null }>) {
    const { error } = await p;
    setMsg(error ? error.message : ""); load();
  }
  const reviewShop = (s: Row, status: string) => {
    const note = status === "approved" ? null : prompt(`Reason for ${status === "rejected" ? "rejecting" : "suspending"} "${s.name}"?`);
    if (status !== "approved" && !note) return;
    run(supabase!.from("shops").update({ status, review_note: note }).eq("id", s.id));
  };

  if (state === "loading") return <Shell><p className="text-muted">Loading...</p></Shell>;
  if (state === "nokeys") return <Shell><Note>Supabase is not configured.</Note></Shell>;
  if (state === "anon") return <Shell><Note>Sign in first. <Link className="font-semibold text-brand" href="/login">Sign in</Link></Note></Shell>;
  if (state === "denied") return <Shell><Note>Admin access required.</Note></Shell>;

  return (
    <Shell>
      <div className="flex gap-2 overflow-x-auto pb-1">
        {TABS.map((t) => <button key={t} onClick={() => setTab(t)} className={`shrink-0 rounded-full px-4 py-2 text-sm font-medium ${tab === t ? "bg-brand text-white" : "bg-white shadow-sm"}`}>{t}</button>)}
      </div>
      {msg && <p role="alert" className="mt-3 rounded-xl bg-red-50 p-3 text-sm text-red-700">{msg}</p>}

      {tab === "Overview" && data.orders !== undefined && (
        <>
          <div className="mt-4 grid grid-cols-2 gap-3 md:grid-cols-4">
            <Stat l="Accounts" v={data.customers} /><Stat l="Active shops" v={data.activeShops} />
            <Stat l="Shops awaiting approval" v={data.pendingShops} /><Stat l="Products" v={data.products} />
            <Stat l="Orders" v={data.orders} /><Stat l="Completed" v={data.done} />
            <Stat l="Cancelled" v={data.cancelled} /><Stat l="Completed value" v={naira(data.value)} />
          </div>
          <p className="mt-3 text-xs text-muted">Commission and VAT reporting arrive with payments (Phase 2).</p>
        </>
      )}

      {tab === "Sellers" && <List rows={data.rows} empty="No shop applications yet.">{(s: Row) => (
        <li key={s.id} className="rounded-2xl bg-white p-4 shadow-sm">
          <div className="flex justify-between"><b>{s.name}</b><span className="text-sm text-brand">{s.status}</span></div>
          <p className="text-sm text-muted">{s.markets?.name}{s.stall_number ? `, stall ${s.stall_number}` : ""}</p>
          <p className="text-sm text-muted">Owner: {s.owner ? `${s.owner.first_name} ${s.owner.last_name} · ${s.owner.phone ?? "no phone"}` : "unknown"}</p>
          {s.description && <p className="mt-1 text-sm">{s.description}</p>}
          {s.review_note && <p className="mt-1 text-xs text-red-600">Note: {s.review_note}</p>}
          <div className="mt-2 flex gap-2">
            {s.status !== "approved" && <button className={btn} onClick={() => reviewShop(s, "approved")}>{s.status === "suspended" ? "Reinstate" : "Approve"}</button>}
            {s.status === "pending" && <button className={ghost} onClick={() => reviewShop(s, "rejected")}>Reject</button>}
            {s.status === "approved" && <button className={ghost} onClick={() => reviewShop(s, "suspended")}>Suspend</button>}
          </div>
        </li>)}</List>}

      {tab === "Markets" && (
        <>
          <form className="mt-4 grid grid-cols-2 gap-2 rounded-2xl bg-white p-4 shadow-sm" onSubmit={(e) => {
            e.preventDefault(); const f = new FormData(e.currentTarget); const form = e.currentTarget;
            const name = String(f.get("name")).trim(), city = String(f.get("city")).trim(), st = String(f.get("state")).trim();
            if (!name || !city || !st) return setMsg("Name, city and state are required.");
            run(supabase!.from("markets").insert({ name, city, state: st, address: String(f.get("address")) || null, description: String(f.get("desc")) || null }) as any).then(() => form.reset());
          }}>
            <input name="name" className={`${input} col-span-2`} placeholder="Market name" />
            <input name="city" className={input} placeholder="City / area" /><input name="state" className={input} placeholder="State" />
            <input name="address" className={`${input} col-span-2`} placeholder="Address" />
            <input name="desc" className={`${input} col-span-2`} placeholder="Description" />
            <button className={`${btn} col-span-2`}>Add market</button>
          </form>
          <List rows={data.rows} empty="No markets.">{(m: Row) => (
            <li key={m.id} className="flex items-center justify-between rounded-2xl bg-white p-4 shadow-sm">
              <div><b>{m.name}</b><p className="text-xs text-muted">{m.city}, {m.state}</p><div className="mt-1"><ImageUpload bucket="public-images" folder={adminId} label={m.cover_url ? "Change cover" : "Add cover"} onDone={(url) => run(supabase!.from("markets").update({ cover_url: url }).eq("id", m.id))} /></div></div>
              <button className={ghost} onClick={() => run(supabase!.from("markets").update({ is_active: !m.is_active }).eq("id", m.id))}>{m.is_active ? "Deactivate" : "Activate"}</button>
            </li>)}</List>
        </>
      )}

      {tab === "Users" && <List rows={data.rows} empty="No users.">{(u: Row) => (
        <li key={u.id} className="flex items-center justify-between rounded-2xl bg-white p-4 shadow-sm">
          <div><b>{u.first_name} {u.last_name}</b><p className="text-xs text-muted">{u.phone ?? u.email ?? u.id} · {u.status}</p></div>
          <button className={ghost} onClick={() => confirm(`${u.status === "active" ? "Suspend" : "Reactivate"} this account?`) && run(supabase!.from("user_profiles").update({ status: u.status === "active" ? "suspended" : "active" }).eq("id", u.id))}>{u.status === "active" ? "Suspend" : "Reactivate"}</button>
        </li>)}</List>}

      {tab === "Orders" && <List rows={data.rows} empty="No orders.">{(o: Row) => (
        <li key={o.id} className="flex items-center justify-between rounded-2xl bg-white p-4 shadow-sm">
          <div><b>{o.order_no}</b> <span className="text-sm text-brand">{String(o.status).replace("_", " ")}</span>
            <p className="text-xs text-muted">{o.shops?.name} · {naira(Number(o.subtotal_kobo))}</p></div>
          {!["completed", "cancelled"].includes(o.status) && <button className={ghost} onClick={() => confirm("Cancel this order? Stock will be returned.") && run(supabase!.from("orders").update({ status: "cancelled" }).eq("id", o.id))}>Cancel</button>}
        </li>)}</List>}

      {tab === "Plans" && data.plans && (
        <>
          <h2 className="mt-5 font-bold">Upgrade requests</h2>
          <List rows={data.requests} empty="No pending requests.">{(r: Row) => (
            <li key={r.id} className="flex items-center justify-between rounded-2xl bg-white p-4 text-sm shadow-sm">
              <div><b>{r.shops?.name}</b> wants <b>{r.plan_id}</b><p className="text-xs text-muted">Confirm their payment first.</p></div>
              <div className="flex gap-2">
                <button className={btn} onClick={() => { const m = Number(prompt("Months to activate?", "1")); if (m > 0) run(supabase!.rpc("admin_set_plan", { p_shop: r.shop_id, p_plan: r.plan_id, p_months: m })); }}>Activate</button>
                <button className={ghost} onClick={() => run(supabase!.from("plan_requests").update({ status: "rejected" }).eq("id", r.id))}>Reject</button>
              </div>
            </li>)}</List>
          <h2 className="mt-6 font-bold">Shop plans</h2>
          <List rows={data.subs} empty="No shops yet.">{(s: Row) => (
            <li key={s.shop_id} className="flex items-center justify-between rounded-2xl bg-white p-4 text-sm shadow-sm">
              <div><b>{s.shops?.name}</b><p className="text-xs text-muted">{s.plan_id}{s.current_period_end ? ` until ${new Date(s.current_period_end).toLocaleDateString("en-NG")}` : ""}</p></div>
              <select className="rounded-lg border border-black/15 px-2 py-1.5 text-xs" value="" aria-label="Set plan"
                onChange={(e) => { const plan = e.target.value; if (!plan) return; const m = plan === "free" ? 0 : Number(prompt("Months to activate?", "1")); if (plan === "free" || m > 0) run(supabase!.rpc("admin_set_plan", { p_shop: s.shop_id, p_plan: plan, p_months: m })); }}>
                <option value="">Change plan...</option>{data.plans.map((p: Row) => <option key={p.id} value={p.id}>{p.name}</option>)}
              </select>
            </li>)}</List>
        </>
      )}

      {tab === "Issues" && <List rows={data.rows} empty="No issue reports.">{(i: Row) => (
        <li key={i.id} className="rounded-2xl bg-white p-4 text-sm shadow-sm">
          <div className="flex justify-between"><span className="text-xs text-muted">{new Date(i.created_at).toLocaleString("en-NG")}</span><b className={i.status === "open" ? "text-red-600" : "text-brand"}>{i.status}</b></div>
          <p className="mt-1">{i.message}</p>
          {i.status === "open" && <button className={`${ghost} mt-2`} onClick={() => run(supabase!.from("issue_reports").update({ status: "resolved" }).eq("id", i.id))}>Mark resolved</button>}
        </li>)}</List>}

      {tab === "Audit" && <List rows={data.rows} empty="No admin actions recorded yet.">{(a: Row) => (
        <li key={a.id} className="rounded-2xl bg-white p-3 text-sm shadow-sm">
          <b>{a.action}</b> {a.entity} <span className="text-xs text-muted">{new Date(a.created_at).toLocaleString("en-NG")}</span>
          <p className="truncate text-xs text-muted">by {a.actor_id ?? "system"} · {a.entity_id}</p>
        </li>)}</List>}
    </Shell>
  );
}

function List({ rows, empty, children }: { rows?: Row[]; empty: string; children: (r: Row) => React.ReactNode }) {
  if (!rows) return <p className="mt-4 text-muted">Loading...</p>;
  if (!rows.length) return <Note>{empty}</Note>;
  return <ul className="mt-4 space-y-3">{rows.map(children)}</ul>;
}
function Shell({ children }: { children: React.ReactNode }) {
  return (
    <main className="mx-auto min-h-screen max-w-5xl px-5 pb-16 pt-6">
      <Link href="/" className="text-sm font-medium text-brand">&larr; Back to marketplace</Link>
      <h1 className="mb-4 mt-3 text-2xl font-extrabold">Admin</h1>
      {children}
    </main>
  );
}
const Stat = ({ l, v }: { l: string; v: number | string }) => <div className="rounded-2xl bg-white p-3 shadow-sm"><p className="text-xs text-muted">{l}</p><p className="text-xl font-extrabold">{v}</p></div>;
const Note = ({ children }: { children: React.ReactNode }) => <p className="mt-4 rounded-2xl bg-white p-6 text-center text-sm text-muted shadow-sm">{children}</p>;
