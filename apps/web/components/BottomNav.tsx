"use client";
import Link from "next/link";
import { useCart } from "@/lib/cart";
import { CartIcon, ExploreIcon, HomeIcon, OrdersIcon, UserIcon } from "./icons";

const tabs = [
  { label: "Home", href: "/", Icon: HomeIcon },
  { label: "Explore", href: "/explore", Icon: ExploreIcon },
  { label: "Cart", href: "/cart", Icon: CartIcon },
  { label: "Orders", href: "/orders", Icon: OrdersIcon },
  { label: "Profile", href: "/profile", Icon: UserIcon },
];
export function BottomNav({ active }: { active?: string }) {
  const { count } = useCart();
  return (
    <nav className="fixed bottom-0 left-0 right-0 z-30 mx-auto flex max-w-md border-t border-black/5 bg-white/90 pb-[env(safe-area-inset-bottom)] backdrop-blur md:max-w-3xl">
      {tabs.map(({ label, href, Icon }) => {
        const on = active === label;
        return (
          <Link key={label} href={href} className={`flex flex-1 flex-col items-center gap-0.5 py-2 text-[11px] font-medium transition active:scale-90 ${on ? "text-brand" : "text-muted"}`}>
            <span className={`relative flex h-8 w-14 items-center justify-center rounded-full transition-all duration-300 ${on ? "scale-100 bg-brand/10" : "scale-95"}`}>
              <Icon />
              {label === "Cart" && count > 0 && (
                <span key={count} className="absolute -right-0.5 -top-1 animate-pop rounded-full bg-brand-accent px-1.5 text-[10px] font-bold text-ink">{count}</span>
              )}
            </span>
            {label}
          </Link>
        );
      })}
    </nav>
  );
}
