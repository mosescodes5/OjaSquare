"use client";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useMemo, useState } from "react";
import { ProductCard } from "@/components/ProductCard";
import { categories } from "@/lib/demo-data";
import { useCatalog, useMarkets, useShops } from "@/lib/catalog";

const field = "w-full rounded-xl border border-black/10 bg-white px-3 py-2 text-sm outline-none focus:border-brand";

function Inner() {
  const sp = useSearchParams();
  const router = useRouter();
  const q = sp.get("q") ?? "";
  const cat = sp.get("cat") ?? "";
  const { products, loading } = useCatalog();
  const { markets } = useMarkets();
  const { shops } = useShops();
  const [market, setMarket] = useState("");
  const [maxNaira, setMaxNaira] = useState("");
  const [inStock, setInStock] = useState(false);
  const [sort, setSort] = useState<"new" | "low" | "high">("new");

  const go = (next: { q?: string; cat?: string }) => {
    const p = new URLSearchParams();
    const nq = next.q ?? q, nc = next.cat ?? cat;
    if (nq) p.set("q", nq);
    if (nc) p.set("cat", nc);
    router.push(`/explore${p.toString() ? `?${p}` : ""}`);
  };

  const term = q.trim().toLowerCase();
  const items = useMemo(() => {
    const max = Number(maxNaira) * 100;
    const out = products.filter((p) =>
      (!market || p.marketId === market) && (!cat || p.category === cat) && (!inStock || p.stock > 0) &&
      (!(max > 0) || p.priceKobo <= max) &&
      (!term || [p.name, p.vendor, p.market, p.category].some((s) => s.toLowerCase().includes(term))));
    if (sort === "low") out.sort((a, b) => a.priceKobo - b.priceKobo);
    if (sort === "high") out.sort((a, b) => b.priceKobo - a.priceKobo);
    return out;
  }, [products, term, market, cat, maxNaira, inStock, sort]);
  const shopHits = term ? shops.filter((s) => s.name.toLowerCase().includes(term)) : [];

  return (
    <main className="mx-auto max-w-7xl px-4 py-6 md:px-6">
      <nav className="text-sm text-muted"><Link href="/" className="hover:text-brand">Home</Link> / <span className="text-ink">{cat || (q ? `Results for "${q}"` : "All products")}</span></nav>
      <div className="mt-4 grid gap-6 lg:grid-cols-[260px_1fr]">
        <aside className="h-fit space-y-5 rounded-2xl bg-white p-5 shadow-sm lg:sticky lg:top-44">
          <div>
            <p className="mb-2 font-bold">Category</p>
            <ul className="space-y-1 text-sm">
              {["", ...categories].map((c) => (
                <li key={c || "all"}><button onClick={() => go({ cat: c })} className={`w-full rounded-lg px-3 py-1.5 text-left transition hover:bg-black/5 ${cat === c ? "bg-brand/10 font-semibold text-brand" : ""}`}>{c || "All categories"}</button></li>
              ))}
            </ul>
          </div>
          <div><p className="mb-2 font-bold">Market</p>
            <select className={field} value={market} onChange={(e) => setMarket(e.target.value)} aria-label="Market"><option value="">All markets and online vendors</option>{markets.map((m) => <option key={m.id} value={m.id}>{m.name}</option>)}</select></div>
          <div><p className="mb-2 font-bold">Maximum price (₦)</p>
            <input className={field} type="number" min="0" placeholder="Any" value={maxNaira} onChange={(e) => setMaxNaira(e.target.value)} /></div>
          <label className="flex items-center gap-2 text-sm font-medium"><input type="checkbox" checked={inStock} onChange={(e) => setInStock(e.target.checked)} /> In stock only</label>
        </aside>

        <section>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h1 className="text-2xl font-extrabold">{cat || (q ? `Results for "${q}"` : "All products")} <span className="text-base font-normal text-muted">({items.length})</span></h1>
            <select className={`${field} w-auto`} value={sort} onChange={(e) => setSort(e.target.value as typeof sort)} aria-label="Sort"><option value="new">Newest</option><option value="low">Price: low to high</option><option value="high">Price: high to low</option></select>
          </div>
          {shopHits.length > 0 && (
            <div className="mt-4 flex flex-wrap gap-2">{shopHits.map((s) => <Link key={s.id} href={`/shop/${s.id}`} className="rounded-full bg-white px-4 py-2 text-sm font-semibold shadow-sm transition hover:-translate-y-0.5 hover:shadow-md">Shop: {s.name}</Link>)}</div>
          )}
          {items.length === 0 ? (
            <p className="mt-6 rounded-2xl bg-white p-10 text-center text-muted shadow-sm">{loading ? "Loading..." : "Nothing matches. Try removing a filter."}</p>
          ) : (
            <ul className="mt-5 grid grid-cols-2 gap-x-4 gap-y-6 sm:grid-cols-3 xl:grid-cols-4">{items.map((p) => <ProductCard key={p.id} p={p} />)}</ul>
          )}
        </section>
      </div>
    </main>
  );
}
export default function ExplorePage() {
  return <Suspense fallback={<p className="p-10 text-muted">Loading...</p>}><Inner /></Suspense>;
}
