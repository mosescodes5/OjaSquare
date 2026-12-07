"use client";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { CategoryArt } from "./CategoryArt";

const slides = [
  { title: "Fresh from your favourite market.", sub: "Order from real traders. Pick up when ready.", cta: "Start shopping", art: "Vegetables & Fruits", bg: "linear-gradient(120deg,#0F5F34,#167C45)", dark: false },
  { title: "Shop smarter, save time.", sub: "Compare prices across sellers in one tap.", cta: "Compare prices", art: "Provisions", bg: "linear-gradient(120deg,#F4A340,#F7BE6D)", dark: true },
  { title: "Your everyday groceries in one place.", sub: "Foodstuff, provisions and household items.", cta: "Browse markets", art: "Grains & Rice", bg: "linear-gradient(120deg,#1E9A59,#25A765)", dark: false },
];

export function BannerCarousel() {
  const [i, setI] = useState(0);
  const paused = useRef(false);
  const startX = useRef<number | null>(null);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const t = setInterval(() => { if (!paused.current) setI((v) => (v + 1) % slides.length); }, 5000);
    return () => clearInterval(t);
  }, []);

  return (
    <div>
      <div className="overflow-hidden rounded-3xl"
        onMouseEnter={() => (paused.current = true)} onMouseLeave={() => (paused.current = false)}
        onTouchStart={(e) => { startX.current = e.touches[0].clientX; paused.current = true; }}
        onTouchEnd={(e) => {
          const dx = e.changedTouches[0].clientX - (startX.current ?? 0);
          if (Math.abs(dx) > 40) setI((v) => (dx < 0 ? (v + 1) % slides.length : (v + slides.length - 1) % slides.length));
          paused.current = false;
        }}>
        <div className="flex transition-transform duration-500 ease-out" style={{ transform: `translateX(-${i * 100}%)` }}>
          {slides.map((s) => (
            <div key={s.title} className={`relative h-40 w-full shrink-0 overflow-hidden p-5 ${s.dark ? "text-ink" : "text-white"}`} style={{ background: s.bg }}>
              <span className="absolute -right-6 -top-8 h-32 w-32 animate-float rounded-full bg-white/15" />
              <span className="absolute bottom-[-30px] left-1/3 h-24 w-24 rounded-full bg-white/10" />
              <CategoryArt name={s.art} className="absolute -right-1 bottom-1 h-36 w-36 animate-float" />
              <p className="max-w-[62%] text-xl font-extrabold leading-tight">{s.title}</p>
              <p className={`mt-1 max-w-[60%] text-xs ${s.dark ? "text-ink/70" : "text-white/80"}`}>{s.sub}</p>
              <Link href="/explore" className={`absolute bottom-4 left-5 rounded-full px-4 py-2 text-xs font-bold transition active:scale-95 ${s.dark ? "bg-ink text-white" : "bg-white text-brand"}`}>{s.cta}</Link>
            </div>
          ))}
        </div>
      </div>
      <div className="mt-2 flex justify-center gap-1.5">
        {slides.map((s, n) => (
          <button key={s.title} aria-label={`Show banner ${n + 1}`} onClick={() => setI(n)}
            className={`h-1.5 rounded-full transition-all duration-300 ${n === i ? "w-5 bg-brand" : "w-1.5 bg-black/15"}`} />
        ))}
      </div>
    </div>
  );
}
