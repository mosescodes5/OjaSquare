import Link from "next/link";
export function SiteFooter() {
  const col = "space-y-2 text-sm text-white/75";
  return (
    <footer className="mt-16 bg-[#0E3D26] text-white">
      <div className="mx-auto grid max-w-7xl gap-8 px-4 py-12 md:grid-cols-4 md:px-6">
        <div>
          <p className="text-2xl font-extrabold">Oja<span className="text-brand-accent">Square</span></p>
          <p className="mt-2 text-sm text-white/75">Your market. Your choice. A home for independent Nigerian vendors and the people who shop with them.</p>
        </div>
        <div><p className="mb-3 font-bold">Shop</p><ul className={col}><li><Link href="/explore" className="hover:text-white">All products</Link></li><li><Link href="/orders" className="hover:text-white">My orders</Link></li><li><Link href="/cart" className="hover:text-white">Cart</Link></li></ul></div>
        <div><p className="mb-3 font-bold">Sell</p><ul className={col}><li><Link href="/seller" className="hover:text-white">Open your shop</Link></li><li><Link href="/pricing" className="hover:text-white">Pricing</Link></li><li><Link href="/seller/chat" className="hover:text-white">Seller messages</Link></li></ul></div>
        <div><p className="mb-3 font-bold">Company</p><ul className={col}><li><Link href="/profile" className="hover:text-white">Help and support</Link></li><li><Link href="/privacy" className="hover:text-white">Privacy policy</Link></li><li><Link href="/terms" className="hover:text-white">Terms</Link></li></ul></div>
      </div>
      <div className="border-t border-white/10 py-4 text-center text-xs text-white/60">&copy; {new Date().getFullYear()} OjaSquare. Lagos, Nigeria.</div>
    </footer>
  );
}
