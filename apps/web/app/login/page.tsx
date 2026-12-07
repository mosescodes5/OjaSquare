"use client";
import Link from "next/link";
import { useState } from "react";
import { getSupabase } from "@/lib/supabase";
import { isValidName, isValidOtp, normaliseNgPhone } from "@/lib/validation";

export default function LoginPage() {
  const [mode, setMode] = useState<"login" | "register">("login");
  const [step, setStep] = useState<"details" | "otp" | "done">("details");
  const [first, setFirst] = useState("");
  const [last, setLast] = useState("");
  const [phone, setPhone] = useState("");
  const [otp, setOtp] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const supabase = getSupabase();

  async function sendOtp() {
    setError("");
    const e164 = normaliseNgPhone(phone);
    if (!e164) return setError("Enter a valid Nigerian phone number, e.g. 0803 123 4567.");
    if (mode === "register" && (!isValidName(first) || !isValidName(last)))
      return setError("Enter your first and last name.");
    if (!supabase) return setError("Supabase is not configured yet. Add keys to .env.local to enable sign-in.");
    setBusy(true);
    const { error } = await supabase.auth.signInWithOtp({
      phone: e164,
      options: { shouldCreateUser: mode === "register", data: { first_name: first.trim(), last_name: last.trim() } },
    });
    setBusy(false);
    if (error) return setError(error.message);
    setStep("otp");
  }

  async function verify() {
    setError("");
    if (!isValidOtp(otp)) return setError("Enter the 6-digit code.");
    if (!supabase) return;
    setBusy(true);
    const { error } = await supabase.auth.verifyOtp({ phone: normaliseNgPhone(phone)!, token: otp, type: "sms" });
    setBusy(false);
    if (error) return setError(error.message);
    setStep("done");
  }

  const input = "w-full rounded-xl border border-black/10 bg-white px-4 py-3 text-sm outline-none focus:border-brand";
  return (
    <main className="mx-auto min-h-screen max-w-md px-5 pt-10">
      <Link href="/" className="text-xl font-extrabold text-brand">Oja<span className="text-brand-accent">Square</span></Link>
      {step === "done" ? (
        <div className="mt-10 rounded-3xl bg-white p-6 text-center shadow-sm">
          <h1 className="text-2xl font-extrabold">You&apos;re in!</h1>
          <p className="mt-1 text-muted">{mode === "register" ? "Registration successful." : "Welcome back."}</p>
          <Link href="/" className="mt-5 inline-block rounded-xl bg-brand px-6 py-3 font-semibold text-white">Start shopping</Link>
          <Link href="/seller" className="mt-3 block text-sm font-medium text-brand">I sell at a market</Link>
        </div>
      ) : (
        <>
          <h1 className="mt-8 text-2xl font-extrabold">{mode === "login" ? "Welcome back" : "Create your account"}</h1>
          <p className="text-muted">{step === "otp" ? `We sent a code to ${phone}.` : "We'll text you a verification code."}</p>
          <div className="mt-5 space-y-3">
            {step === "details" && (
              <>
                {mode === "register" && (
                  <div className="flex gap-3">
                    <input className={input} placeholder="First name" value={first} onChange={(e) => setFirst(e.target.value)} />
                    <input className={input} placeholder="Last name" value={last} onChange={(e) => setLast(e.target.value)} />
                  </div>
                )}
                <div className="flex gap-2">
                  <span className="flex items-center rounded-xl bg-white px-3 text-sm font-semibold">+234</span>
                  <input className={input} inputMode="tel" placeholder="803 123 4567" value={phone} onChange={(e) => setPhone(e.target.value)} />
                </div>
                <button disabled={busy} onClick={sendOtp} className="w-full rounded-xl bg-brand py-3 font-semibold text-white disabled:opacity-60">
                  {busy ? "Sending..." : "Send code"}
                </button>
              </>
            )}
            {step === "otp" && (
              <>
                <input className={input} inputMode="numeric" maxLength={6} placeholder="6-digit code" value={otp} onChange={(e) => setOtp(e.target.value)} />
                <button disabled={busy} onClick={verify} className="w-full rounded-xl bg-brand py-3 font-semibold text-white disabled:opacity-60">
                  {busy ? "Verifying..." : "Verify"}
                </button>
                <button onClick={sendOtp} className="w-full text-sm font-medium text-brand">Resend code</button>
              </>
            )}
            {error && <p role="alert" className="rounded-xl bg-red-50 p-3 text-sm text-red-700">{error}</p>}
          </div>
          {step === "details" && (
            <button onClick={() => { setMode(mode === "login" ? "register" : "login"); setError(""); }} className="mt-6 text-sm font-medium text-brand">
              {mode === "login" ? "New here? Create an account" : "Already registered? Log in"}
            </button>
          )}
        </>
      )}
      {process.env.NEXT_PUBLIC_ENABLE_DEV_LOGIN === "true" && <p className="mt-8 text-center text-xs"><Link href="/dev-login" className="font-semibold text-brand">Developer login (test accounts)</Link></p>}
    </main>
  );
}
