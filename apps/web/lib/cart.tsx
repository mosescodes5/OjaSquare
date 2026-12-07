"use client";
import { createContext, useContext, useEffect, useState, useCallback } from "react";

type CartMap = Record<string, number>;
type CartCtx = { cart: CartMap; count: number; change: (id: string, delta: number, stock: number) => void; clear: () => void };
const Ctx = createContext<CartCtx | null>(null);
const KEY = "ojasquare-cart-v1";

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [cart, setCart] = useState<CartMap>({});
  useEffect(() => {
    try { const raw = localStorage.getItem(KEY); if (raw) setCart(JSON.parse(raw)); } catch {}
  }, []);
  useEffect(() => {
    try { localStorage.setItem(KEY, JSON.stringify(cart)); } catch {}
  }, [cart]);

  const change = useCallback((id: string, delta: number, stock: number) => {
    setCart((c) => {
      const next = Math.max(0, Math.min(stock, (c[id] ?? 0) + delta));
      const copy = { ...c };
      if (next === 0) delete copy[id]; else copy[id] = next;
      return copy;
    });
  }, []);
  const clear = useCallback(() => setCart({}), []);
  const count = Object.values(cart).reduce((a, b) => a + b, 0);
  return <Ctx.Provider value={{ cart, count, change, clear }}>{children}</Ctx.Provider>;
}
export function useCart() {
  const v = useContext(Ctx);
  if (!v) throw new Error("useCart must be used inside CartProvider");
  return v;
}
