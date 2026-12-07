"use client";
import { useEffect, useState } from "react";
import { markets as demoMarkets, products as demo, slug, type Product } from "./demo-data";
import { getSupabase } from "./supabase";

export type Shop = { id: string; name: string; stall?: string | null; description?: string | null; market: string; marketId: string; verified: boolean; whatsapp?: string | null; logoUrl?: string | null; coverUrl?: string | null };
export type Market = { id: string; name: string; area: string; vendors: number; description?: string | null; coverUrl?: string | null };

const tones = ["#e4572e", "#c9a66b", "#8d5a3b", "#e9d8a6", "#9d4edd", "#2a9d8f", "#d62828"];
const toneFor = (s: string) => tones[[...s].reduce((a, c) => a + c.charCodeAt(0), 0) % tones.length];

/** Live products from Supabase when configured, otherwise labelled demo data. */
export function useCatalog() {
  const supabase = getSupabase();
  const [products, setProducts] = useState<Product[]>(supabase ? [] : demo);
  const [loading, setLoading] = useState(!!supabase);

  useEffect(() => {
    if (!supabase) return;
    supabase
      .from("products")
      .select("id,name,description,image_url,price_kobo,unit,stock_qty,is_available,shop_id,product_categories(name),shops(name,market_id,whatsapp_number,markets(name))")
      .order("created_at", { ascending: false })
      .limit(500)
      .then(({ data }) => {
        const rows = (data ?? []) as any[];
        setProducts(
          rows.map((r) => ({
            id: r.id, name: r.name, description: r.description ?? undefined, imageUrl: r.image_url ?? undefined,
            priceKobo: Number(r.price_kobo), unit: r.unit,
            vendor: r.shops?.name ?? "Shop", market: r.shops?.markets?.name ?? "",
            shopId: r.shop_id, marketId: r.shops?.market_id ?? "", whatsapp: r.shops?.whatsapp_number ?? undefined,
            stock: r.is_available ? Number(r.stock_qty) : 0,
            category: r.product_categories?.name ?? "", tone: toneFor(r.name),
          })),
        );
        setLoading(false);
      });
  }, [supabase]);

  return { products, loading, live: !!supabase };
}

/** Approved shops. "verified" means approved by an OjaSquare admin. */
export function useShops() {
  const supabase = getSupabase();
  const [shops, setShops] = useState<Shop[]>(
    supabase ? [] : [...new Map(demo.map((p) => [p.shopId, { id: p.shopId, name: p.vendor, market: p.market, marketId: p.marketId, verified: false } as Shop])).values()],
  );
  const [loading, setLoading] = useState(!!supabase);
  useEffect(() => {
    if (!supabase) return;
    supabase.from("shops").select("id,name,stall_number,description,logo_url,cover_url,whatsapp_number,market_id,markets(name)").eq("status", "approved").then(({ data }) => {
      setShops(((data ?? []) as any[]).map((s) => ({
        id: s.id, name: s.name, stall: s.stall_number, description: s.description, logoUrl: s.logo_url, coverUrl: s.cover_url,
        market: s.markets?.name ?? "", marketId: s.market_id ?? "", whatsapp: s.whatsapp_number, verified: true,
      })));
      setLoading(false);
    });
  }, [supabase]);
  return { shops, loading };
}

export function useMarkets() {
  const supabase = getSupabase();
  const [markets, setMarkets] = useState<Market[]>(supabase ? [] : demoMarkets);
  const [loading, setLoading] = useState(!!supabase);
  useEffect(() => {
    if (!supabase) return;
    Promise.all([
      supabase.from("markets").select("id,name,city,state,description,cover_url").eq("is_active", true).order("name"),
      supabase.from("shops").select("market_id").eq("status", "approved"),
    ]).then(([m, s]) => {
      const counts = new Map<string, number>();
      for (const r of (s.data ?? []) as any[]) counts.set(r.market_id, (counts.get(r.market_id) ?? 0) + 1);
      setMarkets(((m.data ?? []) as any[]).map((x) => ({ id: x.id, name: x.name, area: `${x.city}, ${x.state}`, vendors: counts.get(x.id) ?? 0, description: x.description, coverUrl: x.cover_url })));
      setLoading(false);
    });
  }, [supabase]);
  return { markets, loading };
}
export { slug };
