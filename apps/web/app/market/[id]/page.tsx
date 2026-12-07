"use client";
import Link from "next/link";
import { useParams } from "next/navigation";
import { Photo } from "@/components/Photo";
import { ProductCard } from "@/components/ProductCard";
import { useCatalog, useMarkets, useShops } from "@/lib/catalog";

export default function MarketPage() {
  const { id } = useParams<{ id: string }>();
  const { markets, loading } = useMarkets();
  const { shops } = useShops();
  const { products } = useCatalog();
  const market = markets.find((m) => m.id === id);
  const mShops = shops.filter((s) => s.marketId === id);
  const items = products.filter((p) => p.marketId === id);
  const cats = [...new Set(items.map((p) => p.category).filter(Boolean))];
  return (
    <main className="mx-auto min-h-screen max-w-7xl px-4 py-6 md:px-6">
      <Link href="/explore" className="text-sm font-medium text-brand">&larr; Explore</Link>
      {!market ? <p className="mt-4 text-muted">{loading ? "Loading..." : "Market not found."}</p> : (
        <>
          <Photo src={market.coverUrl} tone="#F4A340" alt="" className="mt-3 h-28 w-full rounded-3xl" />
          <h1 className="mt-3 text-2xl font-extrabold">{market.name}</h1>
          <p className="text-sm text-muted">{market.area} · {mShops.length} vendors</p>
          {market.description && <p className="mt-2 text-sm">{market.description}</p>}
          {cats.length > 0 && <div className="mt-3 flex flex-wrap gap-2">{cats.map((c) => <span key={c} className="rounded-full bg-white px-3 py-1 text-xs shadow-sm">{c}</span>)}</div>}
          <h2 className="mt-5 font-bold">Shops</h2>
          {mShops.length === 0 ? <p className="mt-2 text-sm text-muted">No approved shops yet.</p> : (
            <ul className="mt-2 space-y-2">{mShops.map((s) => <li key={s.id}><Link href={`/shop/${s.id}`} className="block rounded-2xl bg-white p-3 text-sm font-semibold shadow-sm">{s.name}{s.stall ? <span className="font-normal text-muted"> · stall {s.stall}</span> : null}</Link></li>)}</ul>)}
          <h2 className="mt-5 font-bold">Products</h2>
          {items.length === 0 ? <p className="mt-2 text-sm text-muted">No products listed yet.</p>
            : <ul className="mt-2 grid grid-cols-2 gap-x-4 gap-y-6 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">{items.map((p) => <ProductCard key={p.id} p={p} />)}</ul>}
        </>
      )}
    </main>
  );
}
