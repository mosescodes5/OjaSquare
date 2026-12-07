"use client";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useEffect, useState } from "react";
import { ChatThread } from "@/components/ChatThread";
import { getSupabase } from "@/lib/supabase";

export default function CustomerChat() {
  const { shopId } = useParams<{ shopId: string }>();
  const supabase = getSupabase();
  const [state, setState] = useState<"loading" | "nokeys" | "anon" | "missing" | "ok">("loading");
  const [uid, setUid] = useState("");
  const [shopName, setShopName] = useState("");
  const [order, setOrder] = useState<string | null>(null);

  useEffect(() => {
    setOrder(new URLSearchParams(window.location.search).get("order"));
    (async () => {
      if (!supabase) return setState("nokeys");
      const { data: a } = await supabase.auth.getUser();
      if (!a.user) return setState("anon");
      setUid(a.user.id);
      const { data: s } = await supabase.from("shops").select("name").eq("id", shopId).maybeSingle();
      if (!s) return setState("missing");
      setShopName(s.name); setState("ok");
    })();
  }, [supabase, shopId]);

  return (
    <main className="mx-auto min-h-screen max-w-5xl px-5 pb-16 pt-6">
      <Link href="/orders" className="text-sm font-medium text-brand">&larr; Back</Link>
      <h1 className="mb-3 mt-3 text-2xl font-extrabold">{state === "ok" ? shopName : "Chat"}</h1>
      {state === "loading" && <p className="text-muted">Loading...</p>}
      {state === "nokeys" && <p className="rounded-2xl bg-white p-6 text-muted">Chat needs Supabase. Add your keys to .env.local.</p>}
      {state === "anon" && <p className="rounded-2xl bg-white p-6 text-muted">Sign in to chat with this seller. <Link className="font-semibold text-brand" href="/login">Sign in</Link></p>}
      {state === "missing" && <p className="rounded-2xl bg-white p-6 text-muted">Shop not found.</p>}
      {state === "ok" && <ChatThread role="customer" shopId={shopId} customerId={uid} meId={uid} initialOrder={order} />}
    </main>
  );
}
