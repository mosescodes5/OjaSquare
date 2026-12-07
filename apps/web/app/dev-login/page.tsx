"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { DEV_ACCOUNTS, DEV_PASSWORD } from "@/lib/dev-accounts";
import { getSupabase } from "@/lib/supabase";

const enabled = process.env.NEXT_PUBLIC_ENABLE_DEV_LOGIN === "true";

export default function DevLogin() {
  const router = useRouter();
  const supabase = getSupabase();
  const [busy, setBusy] = useState("");
  const [err, setErr] = useState("");

  async function go(a: (typeof DEV_ACCOUNTS)[number]) {
    setErr(""); setBusy(a.role);
    const { error } = await supabase!.auth.signInWithPassword({ email: a.email, password: DEV_PASSWORD });
    setBusy("");
    if (error) return setErr(`${error.message}. Have you run "pnpm --filter web seed:dev"?`);
    router.push(a.to);
  }

  if (!enabled) return <main className="mx-auto max-w-md p-6 text-muted">Developer login is turned off.</main>;
  return (
    <main className="mx-auto min-h-screen max-w-md px-5 pt-10">
      <Link href="/" className="text-xl font-extrabold text-brand">Oja<span className="text-brand-accent">Square</span></Link>
      <p className="mt-6 rounded-xl bg-brand-accent/20 p-3 text-sm font-medium">Developer login. Test accounts only. Never enable this on a live site.</p>
      <h1 className="mt-5 text-2xl font-extrabold">Sign in as...</h1>
      {!supabase && <p className="mt-3 rounded-xl bg-red-50 p-3 text-sm text-red-700">Supabase keys are missing.</p>}
      <div className="mt-4 space-y-3">
        {DEV_ACCOUNTS.map((a, i) => (
          <button key={a.role} disabled={!supabase || !!busy} onClick={() => go(a)} style={{ animationDelay: `${i * 80}ms` }}
            className="animate-fade-up block w-full rounded-2xl bg-white p-4 text-left shadow-sm transition active:scale-[0.98] disabled:opacity-60">
            <b>{busy === a.role ? "Signing in..." : a.role}</b>
            <p className="text-sm text-muted">{a.blurb}</p>
          </button>
        ))}
      </div>
      {err && <p role="alert" className="mt-4 rounded-xl bg-red-50 p-3 text-sm text-red-700">{err}</p>}
      <button className="mt-6 text-sm font-medium text-red-600" onClick={async () => { await supabase?.auth.signOut(); router.refresh(); }}>Sign out</button>
    </main>
  );
}
