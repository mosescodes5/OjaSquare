// Original OjaSquare icon family: layered, multi-tone, and animated on hover.
// No third-party icon libraries. Hover a parent with the "group" class, or the icon itself, to see it move.
import type { ReactNode, SVGProps } from "react";
type P = SVGProps<SVGSVGElement>;

function S({ children, className = "", ...p }: P & { children: ReactNode }) {
  return (
    <svg viewBox="0 0 48 48" width={26} height={26} aria-hidden {...p} className={`ic overflow-visible ${className}`}>
      <defs>
        <linearGradient id="oj-green" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#34C77B" /><stop offset="1" stopColor="#167C45" /></linearGradient>
        <linearGradient id="oj-gold" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#FFD66B" /><stop offset="1" stopColor="#F4A340" /></linearGradient>
        <linearGradient id="oj-red" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#FF7A59" /><stop offset="1" stopColor="#D62828" /></linearGradient>
        <linearGradient id="oj-roof" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#FF9A6B" /><stop offset="1" stopColor="#E4572E" /></linearGradient>
        <linearGradient id="oj-card" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#E4B676" /><stop offset="1" stopColor="#B9803F" /></linearGradient>
        <linearGradient id="oj-skin" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#B7764A" /><stop offset="1" stopColor="#8A5230" /></linearGradient>
        <linearGradient id="oj-glass" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#F2FBFF" /><stop offset="1" stopColor="#B7E3F3" /></linearGradient>
      </defs>
      {children}
    </svg>
  );
}

export const HomeIcon = (p: P) => (
  <S {...p}>
    <ellipse cx="24" cy="43.5" rx="15" ry="2" fill="#000" opacity=".08" />
    <rect x="31" y="9" width="5" height="10" rx="1" fill="#C94A27" />
    <rect x="11" y="22" width="26" height="21" rx="3" fill="#FFF0CC" />
    <path d="M4 24L24 6l20 18z" fill="url(#oj-roof)" />
    <path d="M9 23L24 10" stroke="#fff" strokeWidth="2" strokeLinecap="round" opacity=".4" />
    <rect x="20" y="29" width="8" height="14" rx="2" fill="#167C45" />
    <circle cx="26" cy="36" r="1" fill="#FFD66B" />
    <rect x="13" y="27" width="5" height="5" rx="1" fill="#9ED9F0" /><rect x="30" y="27" width="5" height="5" rx="1" fill="#9ED9F0" />
  </S>
);
export const ExploreIcon = (p: P) => (
  <S {...p}>
    <circle cx="24" cy="25" r="19" fill="url(#oj-green)" />
    <circle cx="24" cy="25" r="14.5" fill="#FAFAF7" />
    <g className="i-needle"><path d="M24 12l5.5 13h-11z" fill="#E4572E" /><path d="M24 38l-5.5-13h11z" fill="#9AA39D" /></g>
    <circle cx="24" cy="25" r="2" fill="#202923" />
    <ellipse cx="16" cy="12.5" rx="5.5" ry="2.5" fill="#fff" opacity=".35" transform="rotate(-30 16 12.5)" />
  </S>
);
export const CartIcon = (p: P) => (
  <S {...p}>
    <path d="M3 7h6l4.5 24h22.5" fill="none" stroke="#202923" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
    <circle cx="21" cy="12" r="4.6" fill="#E4572E" /><path d="M21 7.4c0-2 1.6-3 3-3" stroke="#167C45" strokeWidth="2" strokeLinecap="round" fill="none" />
    <circle cx="31" cy="11.5" r="4" fill="#F4A340" />
    <path d="M12 16h28l-3.8 15H15.3z" fill="url(#oj-green)" />
    <path d="M17 21h18" stroke="#fff" strokeWidth="2" strokeLinecap="round" opacity=".35" />
    <g className="i-spin"><circle cx="19" cy="39" r="3.8" fill="#202923" /><path d="M19 36v6M16 39h6" stroke="#fff" strokeWidth=".9" /></g>
    <g className="i-spin"><circle cx="33" cy="39" r="3.8" fill="#202923" /><path d="M33 36v6M30 39h6" stroke="#fff" strokeWidth=".9" /></g>
  </S>
);
export const OrdersIcon = (p: P) => (
  <S {...p}>
    <ellipse cx="24" cy="44" rx="15" ry="2" fill="#000" opacity=".08" />
    <path d="M5 17l19-9 19 9v21l-19 8-19-8z" fill="url(#oj-card)" />
    <path d="M5 17l19 9 19-9" stroke="#8A5E2B" strokeWidth="1.6" fill="none" strokeLinejoin="round" />
    <path d="M24 26v20" stroke="#8A5E2B" strokeWidth="1.6" />
    <g className="i-lift"><path d="M14.5 12.5l19 9v6.5l-5-2.4v-6.5z" fill="#F4A340" opacity=".95" /></g>
    <rect x="30" y="33" width="9" height="6" rx="1" fill="#fff" opacity=".9" transform="rotate(-8 34 36)" />
  </S>
);
export const UserIcon = (p: P) => (
  <S {...p}>
    <path d="M7 45c0-9.5 7.5-14 17-14s17 4.5 17 14z" fill="url(#oj-green)" />
    <path d="M20 29h8v5l-4 3-4-3z" fill="#8A5230" />
    <circle cx="24" cy="18" r="10" fill="url(#oj-skin)" />
    <path d="M13.5 17c0-7.5 5-11 10.5-11s10.5 3.5 10.5 11c-3-3.6-6.5-4.6-10.5-4.6S16.5 13.4 13.5 17z" fill="#2B1B12" />
    <g className="i-blink"><circle cx="20" cy="19.5" r="1.4" fill="#202923" /><circle cx="28" cy="19.5" r="1.4" fill="#202923" /></g>
    <path d="M20.5 24c2 1.8 5 1.8 7 0" stroke="#4A2412" strokeWidth="1.6" fill="none" strokeLinecap="round" />
  </S>
);
export const SearchIcon = (p: P) => (
  <S {...p}>
    <g className="i-search">
      <circle cx="20" cy="20" r="13" fill="url(#oj-glass)" stroke="#2F6F4F" strokeWidth="3.2" />
      <path d="M12.5 14.5c2-3 5-4.4 8-4.4" stroke="#fff" strokeWidth="2.6" strokeLinecap="round" fill="none" opacity=".9" />
      <path d="M30 30l13 13" stroke="#8D5A3B" strokeWidth="6.5" strokeLinecap="round" />
    </g>
  </S>
);
export const BellIcon = (p: P) => (
  <S {...p}>
    <g className="i-swing">
      <path d="M24 5c-8 0-12.5 6-12.5 13.5V26L7 33h34l-4.5-7v-7.5C36.5 11 32 5 24 5z" fill="url(#oj-gold)" />
      <path d="M16.5 15c1.8-3 4.2-4.2 7.5-4.2" stroke="#fff" strokeWidth="2.4" strokeLinecap="round" fill="none" opacity=".65" />
      <circle cx="24" cy="5" r="2.6" fill="#C98A1E" />
      <path d="M19 36a5 5 0 0 0 10 0z" fill="#C98A1E" />
    </g>
  </S>
);
export const PinIcon = (p: P) => (
  <S {...p}>
    <ellipse cx="24" cy="44" rx="8" ry="2" fill="#000" opacity=".14" />
    <g className="i-bob">
      <path d="M24 3c-8.3 0-14.5 6.2-14.5 14.5C9.5 28.5 24 42 24 42s14.5-13.5 14.5-24.5C38.5 9.2 32.3 3 24 3z" fill="url(#oj-red)" />
      <circle cx="24" cy="17.5" r="6.2" fill="#fff" />
      <path d="M15 12c2-3 5-4.5 8-4.5" stroke="#fff" strokeWidth="2" strokeLinecap="round" fill="none" opacity=".45" />
    </g>
  </S>
);
export const HeartIcon = ({ filled, className = "", ...p }: P & { filled?: boolean }) => (
  <S {...p} className={`${filled ? "is-fav" : ""} ${className}`}>
    <g className="i-beat">
      {filled ? (
        <>
          <path d="M24 42S5 30.5 5 17.5A10 10 0 0 1 24 12a10 10 0 0 1 19 5.5C43 30.5 24 42 24 42z" fill="url(#oj-red)" />
          <path d="M12 15c1.2-3 4-4.4 6.4-3.8" stroke="#fff" strokeWidth="2.6" strokeLinecap="round" fill="none" opacity=".6" />
        </>
      ) : (
        <path d="M24 42S5 30.5 5 17.5A10 10 0 0 1 24 12a10 10 0 0 1 19 5.5C43 30.5 24 42 24 42z" fill="#FFE9E5" stroke="#E4572E" strokeWidth="3" strokeLinejoin="round" />
      )}
    </g>
  </S>
);
export const ShieldCheckIcon = (p: P) => (
  <S {...p}>
    <path d="M24 3l17 6.5V22c0 11.5-7.2 19.5-17 23C14.2 41.5 7 33.5 7 22V9.5z" fill="url(#oj-green)" />
    <path d="M24 3l17 6.5V22c0 11.5-7.2 19.5-17 23z" fill="#fff" opacity=".13" />
    <path className="i-check" d="M15.5 24.5l6 6 11-12.5" stroke="#fff" strokeWidth="4.2" strokeLinecap="round" strokeLinejoin="round" fill="none" />
  </S>
);
export const StoreIcon = (p: P) => (
  <S {...p}>
    <ellipse cx="24" cy="44.5" rx="17" ry="2" fill="#000" opacity=".08" />
    <rect x="8" y="20" width="32" height="24" rx="2.5" fill="#FFF0CC" />
    <rect x="10" y="27" width="7" height="8" rx="1" fill="#9ED9F0" /><rect x="31" y="27" width="7" height="8" rx="1" fill="#9ED9F0" />
    <rect x="19.5" y="28" width="9" height="16" rx="2" fill="#E4572E" /><circle cx="26.5" cy="37" r="1" fill="#FFD66B" />
    <g className="i-flutter">
      <path d="M5 7h38l3 13H2z" fill="url(#oj-green)" />
      <path d="M13.5 7L11 20M24 7v13M34.5 7L37 20" stroke="#fff" strokeWidth="3.5" opacity=".85" />
      {[6, 13.2, 20.4, 27.6, 34.8, 42].map((x) => <circle key={x} cx={x} cy="20" r="3.6" fill="#167C45" />)}
    </g>
  </S>
);
export const ChatIcon = (p: P) => (
  <S {...p}>
    <path d="M6 11a5 5 0 0 1 5-5h26a5 5 0 0 1 5 5v18a5 5 0 0 1-5 5H21l-9 8v-8h-1a5 5 0 0 1-5-5z" fill="url(#oj-green)" />
    <path d="M10 10c3-2.5 8-3 12-3" stroke="#fff" strokeWidth="2.4" strokeLinecap="round" fill="none" opacity=".4" />
    <circle className="i-dot" cx="16" cy="20" r="2.6" fill="#fff" />
    <circle className="i-dot i-d2" cx="24" cy="20" r="2.6" fill="#fff" />
    <circle className="i-dot i-d3" cx="32" cy="20" r="2.6" fill="#fff" />
  </S>
);

// Simple control glyphs (not decorative).
const ctl = (p: P) => ({ width: 22, height: 22, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 2.4, strokeLinecap: "round" as const, strokeLinejoin: "round" as const, "aria-hidden": true, ...p });
export const PlusIcon = (p: P) => <svg {...ctl(p)}><path d="M12 5v14M5 12h14" /></svg>;
export const MinusIcon = (p: P) => <svg {...ctl(p)}><path d="M5 12h14" /></svg>;
export const ArrowRightIcon = (p: P) => <svg {...ctl(p)}><path d="M5 12h14M13 6l6 6-6 6" /></svg>;
