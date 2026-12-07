"use client";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useEffect, useState } from "react";
import { FavouriteButton } from "@/components/FavouriteButton";
import { ChatIcon, ShieldCheckIcon } from "@/components/icons";
import { Photo } from "@/components/Photo";
import { ProductCard } from "@/components/ProductCard";
import { useCatalog, useShops } from "@/lib/catalog";
import { waLink } from "@/lib/whatsapp";

export default function ShopPage() {
  const { id } = useParams<{ id: string }>();
  const { shops, loading } = useShops();
  const { products } = useCatalog();
  const [origin, setOrigin] = useState("");
  useEffect(() => setOrigin(window.location.origin), []);
  const shop = shops.find((s) => s.id === id);
  const items = products.filter((p) => p.shopId === id);

  if (!shop) return <main className="mx-auto max-w-7xl px-4 py-10 text-muted md:px-6">{loading ? "Loading..." : "Shop not found."}</main>;
  return (
    <main className="mx-auto max-w-7xl px-4 py-6 md:px-6">
      <Photo src={shop.coverUrl} tone="#167C45" alt="" className="h-40 w-full rounded-3xl md:h-56" />
      <div className="relative -mt-10 flex flex-wrap items-end gap-4 px-4 md:px-8">
        <Photo src={shop.logoUrl} tone="#25A765" alt={`${shop.name} logo`} className="h-24 w-24 rounded-3xl border-4 border-paper shadow-md" />
        <div className="min-w-0 flex-1 pt-10">
          <h1 className="flex flex-wrap items-center gap-2 text-3xl font-extrabold">{shop.name}
            {shop.verified && <span title="Approved by OjaSquare" className="inline-flex items-center gap-1 rounded-full bg-brand/10 px-3 py-1 text-xs font-bold text-brand"><ShieldCheckIcon width={18} height={18} /> Verified</span>}</h1>
          <p className="text-sm text-muted">{shop.marketId ? <Link href={`/market/${shop.marketId}`} className="hover:text-brand">{shop.market}</Link> : "Online vendor"}{shop.stall ? `, stall ${shop.stall}` : ""}</p>
        </div>
        <div className="flex flex-wrap gap-2 pb-1">
          <Link href={`/chat/${shop.id}`} className="group inline-flex items-center gap-2 rounded-full bg-brand px-5 py-2.5 text-sm font-bold text-white transition hover:-translate-y-0.5"><ChatIcon width={22} height={22} /> Chat</Link>
          {shop.whatsapp && <a target="_blank" rel="noopener noreferrer" href={waLink(shop.whatsapp, `Hi ${shop.name}, I found your shop on OjaSquare: ${origin}/shop/${shop.id}`)} className="group inline-flex items-center gap-2 rounded-full bg-[#1FA855] px-5 py-2.5 text-sm font-bold text-white transition hover:-translate-y-0.5"><ChatIcon width={22} height={22} /> WhatsApp</a>}
          <FavouriteButton shopId={shop.id} />
        </div>
      </div>
      {shop.description && <p className="mt-5 max-w-3xl px-4 text-ink/80 md:px-8">{shop.description}</p>}
      <h2 className="mt-8 text-2xl font-extrabold">Products <span className="text-base font-normal text-muted">({items.length})</span></h2>
      {items.length === 0 ? <p className="mt-3 text-muted">No products listed yet.</p>
        : <ul className="mt-4 grid grid-cols-2 gap-x-4 gap-y-6 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">{items.map((p) => <ProductCard key={p.id} p={p} />)}</ul>}
    </main>
  );
}
