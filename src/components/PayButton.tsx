"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

declare global {
  interface Window {
    Razorpay?: new (opts: Record<string, unknown>) => { open: () => void };
  }
}

function loadScript() {
  return new Promise<boolean>((resolve) => {
    if (window.Razorpay) return resolve(true);
    const s = document.createElement("script");
    s.src = "https://checkout.razorpay.com/v1/checkout.js";
    s.onload = () => resolve(true);
    s.onerror = () => resolve(false);
    document.body.appendChild(s);
  });
}

export function PayButton({ purpose, jobId, label, description, successUrl, className = "btn-primary" }: { purpose: "TRAINER_PREMIUM" | "JOB_POST"; jobId?: string; label: string; description: string; successUrl: string; className?: string }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const router = useRouter();

  async function verify(payload: Record<string, unknown>) {
    const r = await fetch("/api/payments/verify", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload) });
    const d = await r.json();
    if (!r.ok) throw new Error(d.error || "Verification failed");
    router.push(successUrl);
    router.refresh();
  }

  async function pay() {
    setBusy(true);
    setError("");
    try {
      const r = await fetch("/api/payments/create", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ purpose, jobId }) });
      const d = await r.json();
      if (!r.ok) throw new Error(d.error || "Could not start payment");

      if (d.mode === "mock") {
        if (!confirm(`TEST MODE (Razorpay keys not set)\n\nSimulate a successful payment of ₹${d.amount}?`)) return;
        await verify({ paymentId: d.paymentId, mock: true });
        return;
      }

      if (!(await loadScript()) || !window.Razorpay) throw new Error("Could not load Razorpay. Check your internet.");
      const rz = new window.Razorpay({
        key: d.key,
        order_id: d.orderId,
        amount: d.amount,
        currency: "INR",
        name: document.title.split("|").pop()?.trim(),
        description,
        prefill: d.prefill,
        theme: { color: "#d4ff3a" },
        handler: (resp: Record<string, string>) => verify({ paymentId: d.paymentId, ...resp }).catch((e) => setError(e.message)),
        modal: { ondismiss: () => setBusy(false) },
      });
      rz.open();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Payment failed");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="space-y-2">
      <button onClick={pay} disabled={busy} className={className}>
        {busy ? "Opening payment…" : label}
      </button>
      {error && <p className="text-sm text-red-600">{error}</p>}
    </div>
  );
}
