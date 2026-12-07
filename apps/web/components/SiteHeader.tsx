"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { useCart } from "@/lib/cart";
import { categories } from "@/lib/demo-data";
import { getSupabase } from "@/lib/supabase";
import { CartIcon, SearchIcon, UserIcon } from "./icons";

export function SiteHeader() {
  const router = useRouter();
  const { count } = useCart();
  const [q, setQ] = useState("");
  const [signedIn, setSignedIn] = useState(false);
  const [raised, setRaised] = useState(false);

  useEffect(() => {
    const supabase = getSupabase();
    let unsubscribe: (() => void) | undefined;
    if (supabase) {
      supabase.auth.getUser().then(({ data }) => setSignedIn(!!data.user));
      const { data: sub } = supabase.auth.onAuthStateChange((_e, s) => setSignedIn(!!s?.user));
      unsubscribe = () => sub.subscription.unsubscribe();
    }
    const onScroll = () => setRaised(window.scrollY > 4);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => { window.removeEventListener("scroll", onScroll); unsubscribe?.(); };
  }, []);

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    router.push(q.trim() ? `/explore?q=${encodeURIComponent(q.trim())}` : "/explore");
  };
  const search = (cls: string) => (
    <form onSubmit={submit} className={`items-center rounded-full border border-black/10 bg-paper px-4 py-2 transition focus-within:border-brand focus-within:bg-white focus-within:shadow-md ${cls}`} role="search">
      <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search for rice, tomatoes, shops and more..." className="w-full bg-transparent text-sm outline-none" aria-label="Search" />
      <button aria-label="Search" className="group ml-2 shrink-0"><SearchIcon width={24} height={24} /></button>
    </form>
  );

  return (
    <header className={`sticky top-0 z-40 bg-white transition-shadow ${raised ? "shadow-md" : "border-b border-black/5"}`}>
      <div className="bg-brand text-xs text-white">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-1.5 md:px-6">
          <span>Shop from approved Nigerian vendors</span>
          <nav className="flex gap-4 font-medium"><Link href="/pricing" className="hover:underline">Pricing</Link><Link href="/seller" className="hover:underline">Sell on OjaSquare</Link><Link href="/profile" className="hover:underline">Help</Link></nav>
        </div>
      </div>
      <div className="mx-auto flex max-w-7xl items-center gap-4 px-4 py-3 md:px-6">
        <Link href="/" className="shrink-0 text-2xl font-extrabold text-brand">Oja<span className="text-brand-accent">Square</span></Link>
        {search("hidden flex-1 md:flex")}
        <nav className="ml-auto flex items-center gap-1 md:ml-0">
          <Link href={signedIn ? "/profile" : "/login"} className="group flex items-center gap-2 rounded-full px-3 py-2 text-sm font-semibold transition hover:bg-black/5">
            <UserIcon width={28} height={28} /><span className="hidden sm:inline">{signedIn ? "Account" : "Sign in"}</span>
          </Link>
          <Link href="/cart" className="group relative flex items-center gap-2 rounded-full px-3 py-2 text-sm font-semibold transition hover:bg-black/5" aria-label={`Cart, ${count} items`}>
            <CartIcon width={30} height={30} /><span className="hidden sm:inline">Cart</span>
            {count > 0 && <span key={count} className="absolute left-7 top-0 animate-pop rounded-full bg-brand-accent px-1.5 text-[11px] font-bold text-ink">{count}</span>}
          </Link>
        </nav>
      </div>
      <div className="px-4 pb-3 md:hidden">{search("flex")}</div>
      <nav className="border-t border-black/5" aria-label="Categories">
        <ul className="no-scrollbar mx-auto flex max-w-7xl gap-1 overflow-x-auto px-4 md:px-6">
          {categories.map((c) => (
            <li key={c}><Link href={`/explore?cat=${encodeURIComponent(c)}`} className="block whitespace-nowrap px-3 py-2.5 text-sm font-medium text-ink/80 transition hover:text-brand">{c}</Link></li>
          ))}
        </ul>
      </nav>
    </header>
  );
}
