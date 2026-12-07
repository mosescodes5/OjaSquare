"use client";
import Link from "next/link";
import { useCart } from "@/lib/cart";
import { naira } from "@/lib/format";
import type { Product } from "@/lib/demo-data";
import { MinusIcon, PlusIcon, ShieldCheckIcon } from "./icons";
import { Photo } from "./Photo";

export function ProductCard({ p, className = "" }: { p: Product; className?: string }) {
  const { cart, change } = useCart();
  const qty = cart[p.id] ?? 0;
  const out = p.stock === 0;
  return (
    <li className={`group animate-fade-up ${className}`}>
      <div className="relative overflow-hidden rounded-2xl bg-white shadow-sm">
        <Link href={`/product/${p.id}`} aria-label={p.name}>
          <Photo src={p.imageUrl} tone={p.tone} alt={p.name} className="h-32 w-full transition-transform duration-500 group-hover:scale-105" />
        </Link>
        {out && <span className="absolute left-2 top-2 rounded-full bg-black/60 px-2 py-0.5 text-[10px] font-semibold text-white">Out of stock</span>}
        <div className="absolute bottom-2 right-2">
          {qty === 0 ? (
            <button aria-label={`Add ${p.name}`} disabled={out} onClick={() => change(p.id, 1, p.stock)}
              className="flex h-9 w-9 items-center justify-center rounded-full bg-white text-brand shadow-lg transition active:scale-75 disabled:opacity-40">
              <PlusIcon width={18} height={18} />
            </button>
          ) : (
            <div className="flex animate-pop items-center gap-2 rounded-full bg-brand px-2 py-1 text-white shadow-lg">
              <button aria-label="Decrease" onClick={() => change(p.id, -1, p.stock)} className="transition active:scale-75"><MinusIcon width={16} height={16} /></button>
              <span key={qty} className="w-4 animate-pop text-center text-sm font-bold">{qty}</span>
              <button aria-label="Increase" onClick={() => change(p.id, 1, p.stock)} className="transition active:scale-75"><PlusIcon width={16} height={16} /></button>
            </div>
          )}
        </div>
      </div>
      <div className="px-1 pt-2">
        <Link href={`/product/${p.id}`} className="line-clamp-1 text-sm font-semibold">{p.name}</Link>
        <p className="text-sm font-bold text-brand">{naira(p.priceKobo)} <span className="text-xs font-normal text-muted">/ {p.unit.replace("_", " ")}</span></p>
        <Link href={`/shop/${p.shopId}`} className="flex items-center gap-1 text-xs text-muted"><ShieldCheckIcon width={13} height={13} className="shrink-0 text-brand-fresh" /><span className="line-clamp-1">{p.vendor} · {p.market}</span></Link>
      </div>
    </li>
  );
}
