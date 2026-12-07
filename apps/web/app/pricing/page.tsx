"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { ShieldCheckIcon } from "@/components/icons";
import { naira } from "@/lib/format";
import { DEFAULT_PLANS, planFeatures, type Plan } from "@/lib/plans";
import { getSupabase } from "@/lib/supabase";

export default function Pricing() {
  const [plans, setPlans] = useState<Plan[]>(DEFAULT_PLANS);
  useEffect(() => {
    getSupabase()?.from("plans").select("*").order("sort").then(({ data }) => { if (data?.length) setPlans(data as Plan[]); });
  }, []);
  return (
    <main className="mx-auto max-w-6xl px-4 py-12 md:px-6">
      <div className="text-center">
        <h1 className="animate-fade-up text-4xl font-extrabold">Simple plans for every vendor</h1>
        <p className="mt-3 text-muted">Start free. Upgrade when your shop grows.</p>
      </div>
      <div className="mt-10 grid gap-6 md:grid-cols-3">
        {plans.map((p, i) => (
          <section key={p.id} style={{ animationDelay: `${i * 90}ms` }}
            className={`group animate-fade-up rounded-3xl bg-white p-7 shadow-sm transition hover:-translate-y-1 hover:shadow-xl ${p.id === "pro" ? "ring-2 ring-brand" : ""}`}>
            {p.id === "pro" && <p className="mb-2 inline-block rounded-full bg-brand px-3 py-1 text-xs font-bold text-white">Most popular</p>}
            <h2 className="text-xl font-extrabold">{p.name}</h2>
            <p className="mt-2 text-4xl font-extrabold">{p.price_kobo === 0 ? "Free" : naira(p.price_kobo)}{p.price_kobo > 0 && <span className="text-base font-normal text-muted"> / month</span>}</p>
            <ul className="mt-5 space-y-3 text-sm">
              {planFeatures(p).map((f) => <li key={f} className="flex items-center gap-2"><ShieldCheckIcon width={20} height={20} className="shrink-0" />{f}</li>)}
            </ul>
            <Link href="/seller" className={`mt-6 block rounded-full py-3 text-center font-bold transition active:scale-95 ${p.id === "pro" ? "bg-brand text-white" : "border border-brand text-brand hover:bg-brand/5"}`}>
              {p.id === "free" ? "Start free" : "Open your shop, then upgrade"}
            </Link>
          </section>
        ))}
      </div>
      <section className="mx-auto mt-12 max-w-2xl rounded-2xl bg-white p-6 text-sm shadow-sm">
        <h2 className="font-bold">How do I pay for a paid plan?</h2>
        <p className="mt-1 text-muted">Online billing is coming soon. For now, request an upgrade from your seller dashboard. Our team confirms your payment and activates the plan for a month at a time.</p>
      </section>
    </main>
  );
}
