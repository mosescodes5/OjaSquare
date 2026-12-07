import Link from "next/link";
export const metadata = { title: "Privacy policy | OjaSquare" };
export default function Privacy() {
  return (
    <main className="mx-auto min-h-screen max-w-md px-5 py-8 text-sm leading-relaxed md:max-w-3xl">
      <Link href="/profile" className="font-medium text-brand">&larr; Back</Link>
      <h1 className="mt-3 text-2xl font-extrabold">Privacy policy</h1>
      <p className="mt-2 rounded-xl bg-brand-accent/20 p-3 font-medium">DRAFT. Have a qualified Nigerian lawyer review this against the Nigeria Data Protection Act 2023 before launch.</p>
      <h2 className="mt-5 font-bold">What we collect</h2>
      <p>Your name, phone number, optional email, saved addresses, orders, messages and photos you send, and issue reports. Sellers also give shop and business details.</p>
      <h2 className="mt-5 font-bold">How we use it</h2>
      <p>To run the marketplace: to let you order from sellers, let sellers fulfil orders and chat with you, keep the platform safe, and give support.</p>
      <h2 className="mt-5 font-bold">Who sees it</h2>
      <p>A seller sees your first name, your orders with them and your messages with them. We do not show your phone number to sellers. Our service providers (hosting, database, SMS) process data for us.</p>
      <h2 className="mt-5 font-bold">Your rights</h2>
      <p>You can ask to see, correct or delete your data, subject to legal duties such as keeping order records. Contact support through the Profile page.</p>
      <h2 className="mt-5 font-bold">Retention and security</h2>
      <p>We keep data while your account is active and as the law requires. Access is restricted by role and protected with database-level security.</p>
    </main>
  );
}
