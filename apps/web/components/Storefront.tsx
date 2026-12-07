"use client";
import Link from "next/link";
import { useCatalog, useMarkets, useShops } from "@/lib/catalog";
import { categories } from "@/lib/demo-data";
import { CategoryArt, categoryTone } from "./CategoryArt";
import { ArrowRightIcon, ChatIcon, OrdersIcon, ShieldCheckIcon, StoreIcon } from "./icons";
import { Photo } from "./Photo";
import { ProductCard } from "./ProductCard";
import { Reveal } from "./Reveal";

const heroArt = ["Vegetables & Fruits", "Grains & Rice", "Provisions", "Cooking Ingredients"];
const promos = [
  { title: "Fresh from your favourite market", sub: "Real traders, real produce.", bg: "#E6F7EC", art: "Vegetables & Fruits" },
  { title: "Shop smarter, save time", sub: "Compare prices across sellers.", bg: "#FFF0DE", art: "Provisions" },
  { title: "Everyday groceries in one place", sub: "Foodstuff, provisions, household.", bg: "#F0EAFB", art: "Grains & Rice" },
];
const trust = [
  { Icon: ShieldCheckIcon, title: "Approved sellers", text: "Every shop is reviewed by us before it goes live." },
  { Icon: ChatIcon, title: "Confirm before you commit", text: "Chat with the seller. Price or quantity changes need your approval." },
  { Icon: OrdersIcon, title: "Pickup PIN protection", text: "Your order is only handed over when you give the seller your PIN." },
];
const steps = [
  { Icon: StoreIcon, title: "Create your shop", text: "Add your name, WhatsApp number and photos." },
  { Icon: OrdersIcon, title: "List your products", text: "Set prices, units and stock in minutes." },
  { Icon: ChatIcon, title: "Chat with buyers", text: "Customers message you on OjaSquare or WhatsApp." },
  { Icon: ShieldCheckIcon, title: "Hand over safely", text: "Confirm each order with the buyer's PIN." },
];

export function Storefront() {
  const { products, loading, live } = useCatalog();
  const { markets } = useMarkets();
  const { shops } = useShops();
  const grid = "grid grid-cols-2 gap-x-4 gap-y-6 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5";

  return (
    <div>
      <section className="relative overflow-hidden bg-gradient-to-br from-[#0B4A29] via-brand to-brand-fresh text-white">
        <span className="absolute -left-20 -top-24 h-72 w-72 rounded-full bg-white/10" />
        <div className="relative mx-auto grid max-w-7xl items-center gap-8 px-4 py-12 md:grid-cols-2 md:px-6 md:py-20">
          <div className="animate-fade-up">
            <p className="inline-block rounded-full bg-white/15 px-3 py-1 text-xs font-semibold">Nigeria&apos;s home for independent vendors</p>
            <h1 className="mt-4 text-4xl font-extrabold leading-tight md:text-5xl">Shop from real Nigerian vendors, all in one place.</h1>
            <p className="mt-4 max-w-lg text-white/85">Browse shops from markets and WhatsApp businesses, compare prices, chat with sellers and pick up your order.</p>
            <div className="mt-6 flex flex-wrap gap-3">
              <Link href="/explore" className="group inline-flex items-center gap-2 rounded-full bg-white px-6 py-3 font-bold text-brand shadow-lg transition hover:-translate-y-0.5 active:scale-95">Start shopping <ArrowRightIcon width={18} height={18} /></Link>
              <Link href="/seller" className="rounded-full border-2 border-white/70 px-6 py-3 font-bold transition hover:bg-white hover:text-brand active:scale-95">Open your shop</Link>
            </div>
          </div>
          <div className="relative hidden h-80 md:block" aria-hidden>
            {heroArt.map((a, i) => (
              <div key={a} style={{ animationDelay: `${i * 700}ms`, left: `${[8, 46, 18, 56][i]}%`, top: `${[4, 14, 52, 58][i]}%` }}
                className="absolute flex h-36 w-36 animate-float items-center justify-center rounded-3xl bg-white/15 shadow-xl backdrop-blur">
                <CategoryArt name={a} className="h-24 w-24" />
              </div>
            ))}
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-7xl px-4 md:px-6">
        <section className="-mt-6 grid gap-3 md:grid-cols-3">
          {promos.map((p, i) => (
            <Link href="/explore" key={p.title} style={{ background: p.bg, animationDelay: `${i * 90}ms` }}
              className="group relative flex animate-fade-up items-center justify-between overflow-hidden rounded-2xl p-5 shadow-md transition hover:-translate-y-1 hover:shadow-lg">
              <div><p className="font-extrabold leading-tight">{p.title}</p><p className="mt-1 text-sm text-ink/70">{p.sub}</p></div>
              <CategoryArt name={p.art} className="h-16 w-16 shrink-0 transition-transform duration-300 group-hover:scale-110 group-hover:-rotate-6" />
            </Link>
          ))}
        </section>

        <Reveal className="pt-12">
          <h2 className="text-2xl font-extrabold">Shop by category</h2>
          <div className="mt-4 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
            {categories.map((c) => (
              <Link key={c} href={`/explore?cat=${encodeURIComponent(c)}`} style={{ background: categoryTone[c] }}
                className="group flex flex-col items-center gap-2 rounded-2xl px-3 pb-4 pt-5 text-center transition duration-200 hover:-translate-y-1 hover:shadow-lg active:scale-95">
                <CategoryArt name={c} className="h-16 w-16 transition-transform duration-300 group-hover:scale-110 group-hover:-rotate-3" />
                <span className="text-sm font-bold leading-tight">{c}</span>
              </Link>
            ))}
          </div>
        </Reveal>

        {shops.length > 0 && (
          <Reveal className="pt-12">
            <Heading title="Shops on OjaSquare" />
            <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {shops.slice(0, 8).map((s) => (
                <Link key={s.id} href={`/shop/${s.id}`} className="group overflow-hidden rounded-2xl bg-white shadow-sm transition duration-200 hover:-translate-y-1 hover:shadow-lg">
                  <Photo src={s.coverUrl} tone="#167C45" alt="" className="h-28 w-full" />
                  <div className="flex items-center gap-2 p-4">
                    <div className="min-w-0 flex-1"><p className="truncate font-bold">{s.name}</p><p className="truncate text-xs text-muted">{s.market || "Online vendor"}</p></div>
                    {s.verified && <ShieldCheckIcon width={26} height={26} />}
                  </div>
                </Link>
              ))}
            </div>
          </Reveal>
        )}

        {markets.length > 0 && (
          <Reveal className="pt-12">
            <Heading title="Popular markets" />
            <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {markets.map((m) => (
                <Link key={m.id} href={`/market/${m.id}`} className="overflow-hidden rounded-2xl bg-white shadow-sm transition duration-200 hover:-translate-y-1 hover:shadow-lg">
                  <Photo src={m.coverUrl} tone="#F4A340" alt="" className="h-28 w-full" />
                  <div className="p-4"><p className="font-bold">{m.name}</p><p className="text-xs text-muted">{m.area}</p><p className="mt-1 text-xs font-semibold text-brand">{m.vendors} vendors</p></div>
                </Link>
              ))}
            </div>
          </Reveal>
        )}

        <Reveal className="pt-12">
          <Heading title="Recently added" />
          {!live && <p className="text-xs text-muted">Demonstration data. Not real prices or shops.</p>}
          <ul className={`${grid} mt-4`}>
            {loading && products.length === 0
              ? Array.from({ length: 10 }, (_, n) => <li key={n}><div className="skeleton h-32 rounded-2xl" /><div className="skeleton mt-2 h-4 w-3/4 rounded" /><div className="skeleton mt-1 h-4 w-1/2 rounded" /></li>)
              : products.slice(0, 15).map((p) => <ProductCard key={p.id} p={p} />)}
          </ul>
        </Reveal>

        <Reveal className="pt-14">
          <div className="grid gap-4 md:grid-cols-3">
            {trust.map(({ Icon, title, text }) => (
              <div key={title} className="group flex gap-4 rounded-2xl bg-white p-5 shadow-sm transition hover:shadow-lg">
                <Icon width={44} height={44} className="shrink-0" />
                <div><p className="font-bold">{title}</p><p className="mt-1 text-sm text-muted">{text}</p></div>
              </div>
            ))}
          </div>
        </Reveal>

        <Reveal className="pt-14">
          <div className="overflow-hidden rounded-3xl bg-[#0E3D26] p-8 text-white md:p-12">
            <h2 className="text-3xl font-extrabold">Sell on OjaSquare</h2>
            <p className="mt-2 max-w-xl text-white/80">Run your WhatsApp business from a proper online shop. Free to start.</p>
            <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {steps.map(({ Icon, title, text }, i) => (
                <div key={title} className="group">
                  <div className="flex items-center gap-3"><Icon width={46} height={46} /><span className="text-sm font-bold text-brand-accent">Step {i + 1}</span></div>
                  <p className="mt-2 font-bold">{title}</p><p className="text-sm text-white/70">{text}</p>
                </div>
              ))}
            </div>
            <Link href="/seller" className="mt-8 inline-flex items-center gap-2 rounded-full bg-brand-accent px-6 py-3 font-bold text-ink transition hover:-translate-y-0.5 active:scale-95">Open your shop <ArrowRightIcon width={18} height={18} /></Link>
          </div>
        </Reveal>
      </div>
    </div>
  );
}

function Heading({ title }: { title: string }) {
  return (
    <div className="flex items-end justify-between">
      <h2 className="text-2xl font-extrabold">{title}</h2>
      <Link href="/explore" className="text-sm font-semibold text-brand hover:underline">See all</Link>
    </div>
  );
}
