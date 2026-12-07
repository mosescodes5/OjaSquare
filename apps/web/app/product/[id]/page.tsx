"use client";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useEffect, useState } from "react";
import { ChatIcon, MinusIcon, PlusIcon, ShieldCheckIcon } from "@/components/icons";
import { Photo } from "@/components/Photo";
import { comparable } from "@/lib/compare";
import { useCart } from "@/lib/cart";
import { useCatalog } from "@/lib/catalog";
import { naira } from "@/lib/format";
import { waLink } from "@/lib/whatsapp";

export default function ProductPage() {
  const { id } = useParams<{ id: string }>();
  const { products, loading } = useCatalog();
  const { change } = useCart();
  const [qty, setQty] = useState(1);
  const [added, setAdded] = useState(false);
  const [origin, setOrigin] = useState("");
  useEffect(() => setOrigin(window.location.origin), []);
  const p = products.find((x) => x.id === id);

  if (!p) return <main className="mx-auto max-w-7xl px-4 py-10 text-muted md:px-6">{loading ? "Loading..." : "Product not found."}</main>;
  const unit = p.unit.replace("_", " ");
  const others = comparable(products, p);
  const out = p.stock === 0;

  return (
    <main className="mx-auto max-w-7xl px-4 py-6 md:px-6">
      <nav className="text-sm text-muted"><Link href="/" className="hover:text-brand">Home</Link> / {p.category && <><Link href={`/explore?cat=${encodeURIComponent(p.category)}`} className="hover:text-brand">{p.category}</Link> / </>}<span className="text-ink">{p.name}</span></nav>
      <div className="mt-5 grid gap-8 md:grid-cols-2">
        <Photo src={p.imageUrl} tone={p.tone} alt={p.name} className="aspect-square w-full rounded-3xl shadow-md" />
        <div className="animate-fade-up">
          <h1 className="text-3xl font-extrabold">{p.name}</h1>
          <p className="mt-2 text-3xl font-extrabold text-brand">{naira(p.priceKobo)} <span className="text-base font-normal text-muted">/ {unit}</span></p>
          <p className={`mt-2 inline-block rounded-full px-3 py-1 text-sm font-semibold ${out ? "bg-red-50 text-red-600" : "bg-brand/10 text-brand"}`}>{out ? "Out of stock" : `${p.stock} ${unit} available`}</p>
          {p.description && <p className="mt-4 text-ink/80">{p.description}</p>}

          <div className="mt-5 flex items-center gap-3 rounded-2xl bg-white p-4 shadow-sm">
            <ShieldCheckIcon width={36} height={36} />
            <div><p className="text-sm text-muted">Sold by</p>
              <Link href={`/shop/${p.shopId}`} className="font-bold hover:text-brand">{p.vendor}</Link>
              <p className="text-xs text-muted">{p.marketId ? <Link href={`/market/${p.marketId}`}>{p.market}</Link> : "Online vendor"}</p></div>
          </div>

          {!out && (
            <div className="mt-5 flex flex-wrap items-center gap-3">
              <div className="flex items-center gap-4 rounded-full bg-white px-4 py-2 shadow-sm">
                <button aria-label="Decrease" onClick={() => setQty(Math.max(1, qty - 1))} className="transition active:scale-75"><MinusIcon /></button>
                <span key={qty} className="w-6 animate-pop text-center font-bold">{qty}</span>
                <button aria-label="Increase" onClick={() => setQty(Math.min(p.stock, qty + 1))} className="transition active:scale-75"><PlusIcon /></button>
              </div>
              <button onClick={() => { change(p.id, qty, p.stock); setAdded(true); }} className="rounded-full bg-brand px-8 py-3 font-bold text-white shadow-md transition hover:-translate-y-0.5 active:scale-95">Add to cart · {naira(p.priceKobo * qty)}</button>
            </div>
          )}
          {added && <p role="status" className="mt-3 animate-fade-up text-sm text-brand">Added to your cart. <Link href="/cart" className="font-semibold underline">View cart</Link></p>}

          <div className="mt-5 flex flex-wrap gap-3">
            <Link href={`/chat/${p.shopId}`} className="group inline-flex items-center gap-2 rounded-full border border-brand px-5 py-2.5 text-sm font-bold text-brand transition hover:bg-brand/5"><ChatIcon width={22} height={22} /> Ask the seller</Link>
            {p.whatsapp && (
              <a target="_blank" rel="noopener noreferrer" href={waLink(p.whatsapp, `Hi ${p.vendor}, I'm interested in "${p.name}" (${naira(p.priceKobo)} per ${unit}) on OjaSquare: ${origin}/product/${p.id}`)}
                className="group inline-flex items-center gap-2 rounded-full bg-[#1FA855] px-5 py-2.5 text-sm font-bold text-white transition hover:-translate-y-0.5"><ChatIcon width={22} height={22} /> Message on WhatsApp</a>
            )}
          </div>
        </div>
      </div>

      {others.length > 1 && (
        <section className="mt-12">
          <h2 className="text-xl font-extrabold">Compare sellers</h2>
          <p className="text-sm text-muted">Same product and same unit only.</p>
          <div className="mt-3 overflow-x-auto rounded-2xl bg-white shadow-sm">
            <table className="w-full min-w-[520px] text-left text-sm">
              <thead className="border-b border-black/5 text-muted"><tr><th className="p-3">Seller</th><th className="p-3">Market</th><th className="p-3">Availability</th><th className="p-3 text-right">Price</th></tr></thead>
              <tbody>{others.map((o, i) => (
                <tr key={o.id} className="border-b border-black/5 last:border-0 transition hover:bg-black/[0.02]">
                  <td className="p-3 font-semibold"><Link href={`/product/${o.id}`}>{o.vendor}</Link></td><td className="p-3 text-muted">{o.market || "Online"}</td>
                  <td className="p-3">{o.stock > 0 ? `${o.stock} available` : "Out of stock"}</td>
                  <td className="p-3 text-right font-bold text-brand">{naira(o.priceKobo)}{i === 0 && <span className="ml-2 rounded-full bg-brand/10 px-2 py-0.5 text-[11px]">Lowest</span>}</td>
                </tr>))}</tbody>
            </table>
          </div>
        </section>
      )}
    </main>
  );
}
