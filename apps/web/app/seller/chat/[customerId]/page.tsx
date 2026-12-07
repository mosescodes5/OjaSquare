"use client";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useEffect, useState } from "react";
import { ChatThread } from "@/components/ChatThread";
import { getSupabase } from "@/lib/supabase";

export default function SellerThread() {
  const { customerId } = useParams<{ customerId: string }>();
  const supabase = getSupabase();
  const [uid, setUid] = useState("");
  const [shopId, setShopId] = useState("");
  const [name, setName] = useState("Customer");
  const [note, setNote] = useState("Loading...");

  useEffect(() => {
    (async () => {
      if (!supabase) return setNote("Supabase is not configured.");
      const { data: a } = await supabase.auth.getUser();
      if (!a.user) return setNote("Sign in first.");
      const { data: shop } = await supabase.from("shops").select("id").eq("owner_id", a.user.id).eq("status", "approved").maybeSingle();
      if (!shop) return setNote("You need an approved shop to use chat.");
      const { data: n } = await supabase.rpc("customer_first_name", { p_customer: customerId });
      setUid(a.user.id); setShopId(shop.id); if (n) setName(n); setNote("");
    })();
  }, [supabase, customerId]);

  return (
    <main className="mx-auto min-h-screen max-w-5xl px-5 pb-16 pt-6">
      <Link href="/seller/chat" className="text-sm font-medium text-brand">&larr; Messages</Link>
      <h1 className="mb-3 mt-3 text-2xl font-extrabold">{name}</h1>
      {note ? <p className="text-muted">{note}</p> : <ChatThread role="seller" shopId={shopId} customerId={customerId} meId={uid} />}
    </main>
  );
}
