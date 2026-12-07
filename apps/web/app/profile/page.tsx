"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import { getSupabase } from "@/lib/supabase";
import { isValidName } from "@/lib/validation";

type Row = Record<string, any>;
const input = "w-full rounded-xl border border-black/10 bg-white px-3 py-2.5 text-sm outline-none focus:border-brand";
const btn = "rounded-xl bg-brand px-4 py-2.5 text-sm font-semibold text-white disabled:opacity-60";
const support = process.env.NEXT_PUBLIC_SUPPORT_EMAIL;

export default function ProfilePage() {
  const supabase = getSupabase();
  const router = useRouter();
  const [state, setState] = useState<"loading" | "nokeys" | "anon" | "ok">("loading");
  const [uid, setUid] = useState("");
  const [phone, setPhone] = useState("");
  const [profile, setProfile] = useState<Row>({});
  const [addresses, setAddresses] = useState<Row[]>([]);
  const [favs, setFavs] = useState<Row[]>([]);
  const [orders, setOrders] = useState<Row[]>([]);
  const [msg, setMsg] = useState("");
  const [ok, setOk] = useState("");

  const load = useCallback(async () => {
    if (!supabase) return setState("nokeys");
    const { data: a } = await supabase.auth.getUser();
    if (!a.user) return setState("anon");
    setUid(a.user.id); setPhone(a.user.phone ? `+${a.user.phone.replace(/^\+/, "")}` : "");
    const [p, ad, f, o] = await Promise.all([
      supabase.from("user_profiles").select("*").eq("id", a.user.id).maybeSingle(),
      supabase.from("addresses").select("*").order("created_at", { ascending: false }),
      supabase.from("favourites").select("shop_id, shops(id,name,markets(name))").order("created_at", { ascending: false }),
      supabase.from("orders").select("id,order_no").order("created_at", { ascending: false }).limit(20),
    ]);
    setProfile(p.data ?? {}); setAddresses(ad.data ?? []); setFavs(f.data ?? []); setOrders(o.data ?? []);
    setState("ok");
  }, [supabase]);
  useEffect(() => { load(); }, [load]);

  const done = (error: { message: string } | null, success = "Saved.") => { setMsg(error ? error.message : ""); setOk(error ? "" : success); load(); };

  async function saveProfile(f: FormData) {
    const first = String(f.get("first")).trim(), last = String(f.get("last")).trim(), email = String(f.get("email")).trim();
    if (!isValidName(first) || !isValidName(last)) { setOk(""); return setMsg("Enter your first and last name."); }
    if (email && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) { setOk(""); return setMsg("Enter a valid email or leave it blank."); }
    done((await supabase!.from("user_profiles").update({ first_name: first, last_name: last, email: email || null }).eq("id", uid)).error);
  }
  async function addAddress(f: FormData, form: HTMLFormElement) {
    const label = String(f.get("label")).trim(), line1 = String(f.get("line1")).trim(), city = String(f.get("city")).trim(), st = String(f.get("state")).trim();
    if (!label || line1.length < 5 || !city || !st) { setOk(""); return setMsg("Enter a label, street address, city and state."); }
    const { error } = await supabase!.from("addresses").insert({ user_id: uid, label, line1, area: String(f.get("area")).trim() || null, city, state: st });
    if (!error) form.reset();
    done(error, "Address saved.");
  }
  async function reportIssue(f: FormData, form: HTMLFormElement) {
    const message = String(f.get("message")).trim(), order = String(f.get("order"));
    if (message.length < 5) { setOk(""); return setMsg("Please describe the issue (at least 5 characters)."); }
    const { error } = await supabase!.from("issue_reports").insert({ user_id: uid, message, order_id: order || null });
    if (!error) form.reset();
    done(error, "Thanks. We have received your report.");
  }
  async function logout() { await supabase!.auth.signOut(); router.push("/"); }

  return (
    <main className="mx-auto min-h-screen max-w-5xl px-5 pb-24 pt-6">
      <h1 className="text-2xl font-extrabold">Profile</h1>
      {state === "loading" && <p className="mt-3 text-muted">Loading...</p>}
      {state === "nokeys" && <p className="mt-3 rounded-2xl bg-white p-6 text-muted">Supabase is not configured. Add your keys to .env.local.</p>}
      {state === "anon" && <p className="mt-3 rounded-2xl bg-white p-6 text-muted">Sign in to see your profile. <Link className="font-semibold text-brand" href="/login">Sign in</Link></p>}
      {state === "ok" && (
        <>
          {msg && <p role="alert" className="mt-3 rounded-xl bg-red-50 p-3 text-sm text-red-700">{msg}</p>}
          {ok && <p role="status" className="mt-3 rounded-xl bg-brand/10 p-3 text-sm text-brand">{ok}</p>}

          <Section title="Personal information">
            <form key={profile.id} onSubmit={(e) => { e.preventDefault(); saveProfile(new FormData(e.currentTarget)); }} className="grid grid-cols-2 gap-2">
              <input name="first" className={input} defaultValue={profile.first_name} placeholder="First name" />
              <input name="last" className={input} defaultValue={profile.last_name} placeholder="Last name" />
              <input className={`${input} col-span-2 bg-black/5`} value={phone} readOnly aria-label="Phone number" />
              <input name="email" className={`${input} col-span-2`} defaultValue={profile.email ?? ""} placeholder="Email (optional)" />
              <button className={`${btn} col-span-2`}>Save</button>
            </form>
          </Section>

          <Section title="Saved addresses">
            <ul className="space-y-2">
              {addresses.length === 0 && <li className="text-sm text-muted">No saved addresses yet.</li>}
              {addresses.map((a) => (
                <li key={a.id} className="flex items-start justify-between rounded-xl bg-black/[0.03] p-3 text-sm">
                  <div><b>{a.label}</b><p className="text-muted">{a.line1}{a.area ? `, ${a.area}` : ""}, {a.city}, {a.state}</p></div>
                  <button className="text-red-600" onClick={async () => confirm("Delete this address?") && done((await supabase!.from("addresses").delete().eq("id", a.id)).error, "Address removed.")}>Delete</button>
                </li>
              ))}
            </ul>
            <form onSubmit={(e) => { e.preventDefault(); addAddress(new FormData(e.currentTarget), e.currentTarget); }} className="mt-3 grid grid-cols-2 gap-2">
              <input name="label" className={input} placeholder="Label (Home, Work)" />
              <input name="area" className={input} placeholder="Area (optional)" />
              <input name="line1" className={`${input} col-span-2`} placeholder="Street address" />
              <input name="city" className={input} placeholder="City" />
              <input name="state" className={input} placeholder="State" defaultValue="Lagos" />
              <button className={`${btn} col-span-2`}>Add address</button>
            </form>
          </Section>

          <Section title="Favourite shops">
            {favs.length === 0 ? <p className="text-sm text-muted">Tap Favourite on a shop to save it here.</p> : (
              <ul className="space-y-2">{favs.map((f) => (
                <li key={f.shop_id} className="flex items-center justify-between text-sm">
                  <Link href={`/shop/${f.shop_id}`} className="font-semibold">{f.shops?.name}<span className="font-normal text-muted"> · {f.shops?.markets?.name}</span></Link>
                  <button className="text-red-600" onClick={async () => done((await supabase!.from("favourites").delete().eq("shop_id", f.shop_id)).error, "Removed.")}>Remove</button>
                </li>))}</ul>)}
          </Section>

          <Section title="Orders and notifications">
            <Link href="/orders" className="text-sm font-semibold text-brand">View order history &rarr;</Link>
            <p className="mt-2 text-xs text-muted">Push and SMS notifications are not available yet. Check Orders and chat for updates.</p>
          </Section>

          <Section title="Help and support">
            {support && <p className="mb-2 text-sm">Email us: <a className="font-semibold text-brand" href={`mailto:${support}`}>{support}</a></p>}
            <form onSubmit={(e) => { e.preventDefault(); reportIssue(new FormData(e.currentTarget), e.currentTarget); }} className="space-y-2">
              <p className="text-sm font-semibold">Report an issue</p>
              <select name="order" className={input} defaultValue=""><option value="">Not about a specific order</option>{orders.map((o) => <option key={o.id} value={o.id}>{o.order_no}</option>)}</select>
              <textarea name="message" rows={3} maxLength={1000} className={input} placeholder="What went wrong?" />
              <button className={btn}>Send report</button>
            </form>
          </Section>

          <div className="mt-6 flex items-center justify-between text-sm">
            <span><Link href="/privacy" className="font-medium text-brand">Privacy policy</Link> · <Link href="/terms" className="font-medium text-brand">Terms</Link></span>
            <button onClick={logout} className="font-semibold text-red-600">Log out</button>
          </div>
        </>
      )}
    </main>
  );
}
const Section = ({ title, children }: { title: string; children: React.ReactNode }) => (
  <section className="mt-4 rounded-2xl bg-white p-4 shadow-sm"><h2 className="mb-2 font-bold">{title}</h2>{children}</section>
);
