"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { getSupabase } from "@/lib/supabase";

type Row = Record<string, any>;
export default function SellerInbox() {
  const supabase = getSupabase();
  const [rows, setRows] = useState<Row[] | null>(null);
  const [note, setNote] = useState("");

  useEffect(() => {
    (async () => {
      if (!supabase) return setNote("Supabase is not configured.");
      const { data: a } = await supabase.auth.getUser();
      if (!a.user) return setNote("Sign in first.");
      const { data: shop } = await supabase.from("shops").select("id").eq("owner_id", a.user.id).eq("status", "approved").maybeSingle();
      if (!shop) return setNote("You need an approved shop to use chat.");
      const { data: msgs } = await supabase.from("messages").select("customer_id,body,created_at").eq("shop_id", shop.id).order("created_at", { ascending: false }).limit(300);
      const last = new Map<string, Row>();
      for (const m of msgs ?? []) if (!last.has(m.customer_id)) last.set(m.customer_id, m);
      const list = await Promise.all([...last.values()].map(async (m) => {
        const { data: name } = await supabase.rpc("customer_first_name", { p_customer: m.customer_id });
        return { ...m, name: name ?? "Customer" };
      }));
      setRows(list);
    })();
  }, [supabase]);

  return (
    <main className="mx-auto min-h-screen max-w-5xl px-5 pb-16 pt-6">
      <Link href="/seller" className="text-sm font-medium text-brand">&larr; Dashboard</Link>
      <h1 className="mb-3 mt-3 text-2xl font-extrabold">Messages</h1>
      {note && <p className="rounded-2xl bg-white p-6 text-muted">{note}</p>}
      {rows && rows.length === 0 && <p className="rounded-2xl bg-white p-6 text-center text-sm text-muted">No messages yet.</p>}
      <ul className="space-y-2">
        {rows?.map((r) => (
          <li key={r.customer_id}>
            <Link href={`/seller/chat/${r.customer_id}`} className="block rounded-2xl bg-white p-3 shadow-sm">
              <b className="text-sm">{r.name}</b>
              <p className="truncate text-sm text-muted">{r.body ?? "Photo"}</p>
            </Link>
          </li>
        ))}
      </ul>
    </main>
  );
}
