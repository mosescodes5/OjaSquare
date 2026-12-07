import Link from "next/link";
export const metadata = { title: "Terms | OjaSquare" };
export default function Terms() {
  return (
    <main className="mx-auto min-h-screen max-w-md px-5 py-8 text-sm leading-relaxed md:max-w-3xl">
      <Link href="/profile" className="font-medium text-brand">&larr; Back</Link>
      <h1 className="mt-3 text-2xl font-extrabold">Terms of use</h1>
      <p className="mt-2 rounded-xl bg-brand-accent/20 p-3 font-medium">DRAFT. Have a qualified Nigerian lawyer review and complete these terms before launch.</p>
      <h2 className="mt-5 font-bold">The service</h2>
      <p>OjaSquare connects customers with independent market sellers. Sellers are not employees or agents of OjaSquare. Each seller is responsible for the goods they sell.</p>
      <h2 className="mt-5 font-bold">Orders</h2>
      <p>An order is a request until the seller confirms availability and price. Prices or quantities can change only if you approve the change. You can cancel an order while it is still only requested.</p>
      <h2 className="mt-5 font-bold">Pickup</h2>
      <p>Give your pickup PIN to the seller only when you collect your goods. Do not share it earlier.</p>
      <h2 className="mt-5 font-bold">Your account</h2>
      <p>Keep your phone secure. Do not misuse the service, post unlawful content or impersonate others. We may suspend accounts that break these terms.</p>
      <h2 className="mt-5 font-bold">Payments, refunds and delivery</h2>
      <p>Online payments, refunds and delivery are not yet available. These terms will be updated when they launch.</p>
    </main>
  );
}
