'use client';
import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { Frontendlayout } from "../components/layouts/FrontendLayout";
import { useCart } from "../context/CartContext";

type Details = { firstName: string; lastName: string; email: string; phone: string; address: string; city: string; state: string; pinCode: string };
type Quote = { cardPaymentsAvailable: boolean; subtotal: number; shippingFee: number; taxes: number; grandTotal: number; taxRate: number; items: { productId: number; price: number; name: string; quantity: number; image: string; size: string; color: string }[] };
type Receipt = { orderId: string; grandTotal: number; paymentStatus: string; status: string; createdAt: string; deliverySpeed: string; paymentMethod: string; paymentId?: string };
const emptyDetails: Details = { firstName: "", lastName: "", email: "", phone: "", address: "", city: "", state: "", pinCode: "" };
const money = (amount: number) => new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR" }).format(amount);
async function send(path: string, body: unknown) {
    const response = await fetch(path, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
    const payload = await response.json();
    if (!response.ok || !payload.isOk) throw new Error(payload.message || "Could not complete this request. Please try again.");
    return payload;
}
export default function CheckoutPage() {
    const { items, subtotal, clearCart, isLoaded } = useCart();
    const [details, setDetails] = useState<Details>(emptyDetails);
    const [deliverySpeed, setDeliverySpeed] = useState("standard");
    const [paymentMethod, setPaymentMethod] = useState("cod");
    const [step, setStep] = useState(1);
    const [quote, setQuote] = useState<Quote | null>(null);
    const [receipt, setReceipt] = useState<Receipt | null>(null);
    const [error, setError] = useState("");
    const [busy, setBusy] = useState(false);
    const [quoteBusy, setQuoteBusy] = useState(false);
    const [saveAddress, setSaveAddress] = useState(false);
    const inProgress = useRef(false);
    const verifiedSession = useRef("");
    const buildPayload = useCallback(() => ({
        customer: { firstName: details.firstName, lastName: details.lastName, email: details.email, phone: details.phone },
        shippingAddress: { address: details.address, city: details.city, state: details.state, pinCode: details.pinCode },
        items: items.map(item => ({ productId: item.productId, quantity: item.quantity, size: item.size, color: item.color })),
        deliverySpeed,
    }), [details, items, deliverySpeed]);

    useEffect(() => {
        try {
            const saved = localStorage.getItem("fashion_shipping_address");
            if (saved) { setDetails({ ...emptyDetails, ...JSON.parse(saved) }); setSaveAddress(true); }
        } catch { /* Ignore invalid browser preferences. */ }
        const params = new URLSearchParams(window.location.search);
        const sessionId = params.get("session_id");
        if (params.get("canceled")) setError("Payment was cancelled. Your bag is still available.");
        if (!sessionId || verifiedSession.current === sessionId) return;
        verifiedSession.current = sessionId;
        setBusy(true);
        try {
            const saved = sessionStorage.getItem("fashion_pending_shipping");
            if (saved) setDetails({ ...emptyDetails, ...JSON.parse(saved) });
        } catch { /* Receipt does not depend on local preferences. */ }
        send("/api/stripe/verify-session", { sessionId }).then(payload => {
            setReceipt(payload.data); clearCart(); setStep(3);
            sessionStorage.removeItem("fashion_checkout_attempt");
            window.history.replaceState({}, "", "/checkout");
        }).catch(error => {
            setError(error.message);
            verifiedSession.current = "";
        }).finally(() => setBusy(false));
    }, [clearCart]);

    useEffect(() => {
        if (step !== 2) return;
        let active = true;
        setQuoteBusy(true); setError("");
        send("/api/checkout/quote", buildPayload()).then(payload => {
            if (active) setQuote(payload.data);
        }).catch(error => {
            if (active) { setQuote(null); setError(error.message); }
        }).finally(() => { if (active) setQuoteBusy(false); });
        return () => { active = false; };
    }, [step, buildPayload]);

    function proceed(event: React.FormEvent) {
        event.preventDefault();
        setError(""); setStep(2); window.scrollTo({ top: 0 });
        if (saveAddress) localStorage.setItem("fashion_shipping_address", JSON.stringify(details));
        else localStorage.removeItem("fashion_shipping_address");
    }
    async function placeOrder() {
        if (inProgress.current || !quote || quoteBusy) return;
        inProgress.current = true; setBusy(true); setError("");
        try {
            const input = { ...buildPayload(), paymentMethod };
            const fingerprint = JSON.stringify(input);
            let saved: { fingerprint: string; key: string } | null = null;
            try { saved = JSON.parse(sessionStorage.getItem("fashion_checkout_attempt") || "null"); } catch {}
            if (!saved || saved.fingerprint !== fingerprint) saved = { fingerprint, key: crypto.randomUUID() };
            sessionStorage.setItem("fashion_checkout_attempt", JSON.stringify(saved));
            sessionStorage.setItem("fashion_pending_shipping", JSON.stringify(details));
            const payload = { ...input, checkoutKey: saved.key, expectedTotal: quote.grandTotal };
            if (paymentMethod === "stripe") {
                const result = await send("/api/stripe/create-checkout-session", payload);
                if (!result.url) throw new Error("Payment service did not provide a checkout link.");
                window.location.assign(result.url);
                return;
            }
            const result = await send("/api/orders", payload);
            setReceipt(result.data); setStep(3); clearCart(); window.scrollTo({ top: 0 });
            sessionStorage.removeItem("fashion_checkout_attempt");
        } catch (error) {
            setError(error instanceof Error ? error.message : "Could not place your order. Your bag has been kept.");
            if (error instanceof Error && error.message.startsWith("Prices changed")) { setQuote(null); setStep(1); }
        } finally { inProgress.current = false; setBusy(false); }
    }
    const inputClass = "mt-2 w-full rounded-lg border border-border bg-card px-3 py-3 text-sm focus:outline-2 focus:outline-primary";
    if (!isLoaded) return <Frontendlayout><p className="py-16 text-center" role="status">Loading your bag…</p></Frontendlayout>;
    return <Frontendlayout>
        <div className="mx-auto max-w-6xl py-8 sm:py-12">
            <Link href="/cart" className="text-sm text-muted-foreground underline">Back to bag</Link>
            <h1 className="mt-5 font-serif text-3xl sm:text-4xl">{receipt ? "Your order is confirmed" : "Checkout"}</h1>
            {error && <div role="alert" className="my-5 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-800">{error}
                {new URLSearchParams(typeof window === "undefined" ? "" : window.location.search).has("session_id") && <button className="ml-3 underline" onClick={() => window.location.reload()}>Retry verification</button>}
            </div>}
            {busy && <p role="status" className="my-4 text-sm">Please wait while we confirm your request…</p>}
            {receipt ? <section className="mt-8 rounded-2xl border border-border bg-card p-6 sm:p-9">
                <p className="text-muted-foreground">Thank you{details.firstName ? `, ${details.firstName}` : ""}. Keep your order number for reference.</p>
                <dl className="mt-6 grid gap-5 text-sm sm:grid-cols-2">
                    <div><dt className="text-muted-foreground">Order number</dt><dd className="mt-1 break-all font-semibold">{receipt.orderId}</dd></div>
                    <div><dt className="text-muted-foreground">Order total</dt><dd className="mt-1 font-semibold">{money(receipt.grandTotal)}</dd></div>
                    <div><dt className="text-muted-foreground">Payment method</dt><dd className="mt-1">{receipt.paymentMethod}</dd></div>
                    <div><dt className="text-muted-foreground">Payment status</dt><dd className="mt-1">{receipt.paymentStatus === "PAID" ? "Paid and verified" : "Payment due on delivery"}</dd></div>
                </dl>
                <p className="mt-6 text-sm text-muted-foreground">Estimated delivery: {receipt.deliverySpeed === "express" ? "2–3" : "4–7"} business days. Timing depends on your delivery location.</p>
                <div className="mt-7 flex flex-wrap gap-4"><button className="rounded-lg border border-border px-5 py-3 text-sm" onClick={() => window.print()}>Print receipt</button><Link className="rounded-lg bg-primary px-5 py-3 text-sm text-primary-foreground" href="/shop">Continue shopping</Link></div>
            </section> : !items.length && !busy ? <div className="mt-8 rounded-2xl border border-border p-8"><p>Your bag is empty.</p><Link href="/shop" className="mt-4 inline-block underline">Browse the collection</Link></div> :
            <div className="mt-8 grid items-start gap-8 lg:grid-cols-[1fr_360px]">
                <section className="rounded-2xl border border-border bg-card p-5 sm:p-8">
                    <div className="mb-6 flex gap-4 text-sm"><span className={step === 1 ? "font-semibold" : "text-muted-foreground"}>1. Shipping</span><span className={step === 2 ? "font-semibold" : "text-muted-foreground"}>2. Delivery & payment</span></div>
                    {step === 1 ? <form onSubmit={proceed}>
                        <h2 className="font-serif text-2xl">Shipping details</h2>
                        <div className="mt-5 grid gap-4 sm:grid-cols-2">
                            {(Object.keys(emptyDetails) as (keyof Details)[]).map(key => {
                                const labels = { firstName: "First name", lastName: "Last name", email: "Email address", phone: "Phone number", address: "Street address", city: "City", state: "State", pinCode: "PIN code" };
                                const auto = { firstName: "given-name", lastName: "family-name", email: "email", phone: "tel", address: "street-address", city: "address-level2", state: "address-level1", pinCode: "postal-code" };
                                return <label key={key} className={key === "address" ? "text-sm sm:col-span-2" : "text-sm"} htmlFor={`shipping-${key}`}>{labels[key]}
                                    <input id={`shipping-${key}`} className={inputClass} required autoComplete={auto[key]} type={key === "email" ? "email" : key === "phone" ? "tel" : "text"} inputMode={key === "pinCode" ? "numeric" : undefined} pattern={key === "pinCode" ? "[1-9][0-9]{5}" : undefined} maxLength={key === "pinCode" ? 6 : key === "address" ? 300 : key === "email" ? 254 : key === "phone" ? 25 : 70} value={details[key]} onChange={event => setDetails(previous => ({ ...previous, [key]: event.target.value }))} />
                                </label>;
                            })}
                        </div>
                        <label className="mt-5 flex items-center gap-3 text-sm"><input type="checkbox" checked={saveAddress} onChange={event => setSaveAddress(event.target.checked)} />Save address on this device</label>
                        <button className="mt-6 w-full rounded-lg bg-primary px-5 py-3 text-sm font-semibold text-primary-foreground" disabled={busy}>Continue to delivery & payment</button>
                    </form> : <div>
                        <div className="mb-6 flex items-start justify-between gap-3 border-b border-border pb-5"><p className="text-sm">{details.firstName} {details.lastName}<br />{details.address}, {details.city} {details.pinCode}</p><button className="text-sm underline" onClick={() => setStep(1)} disabled={busy}>Edit address</button></div>
                        <fieldset disabled={busy}><legend className="font-serif text-2xl">Delivery</legend>
                            {[["standard", "Standard delivery", "4–7 business days · Free above ₹1,999, otherwise ₹150"], ["express", "Express delivery", "2–3 business days · ₹199"]].map(([value, label, hint]) => <label key={value} className="mt-4 flex cursor-pointer items-start gap-3 rounded-xl border border-border p-4 text-sm"><input className="mt-1" type="radio" name="delivery" value={value} checked={deliverySpeed === value} onChange={() => setDeliverySpeed(value)} /><span><strong>{label}</strong><span className="mt-1 block text-xs text-muted-foreground">{hint}</span></span></label>)}
                        </fieldset>
                        <fieldset className="mt-7" disabled={busy}><legend className="font-serif text-2xl">Payment</legend>
                            {[["cod", "Cash on Delivery", "Pay when your order arrives."], ["stripe", "Credit or debit card", "You will continue to Stripe to enter payment details."]].map(([value, label, hint]) => <label key={value} className="mt-4 flex cursor-pointer items-start gap-3 rounded-xl border border-border p-4 text-sm"><input className="mt-1" type="radio" name="payment" disabled={value === "stripe" && !quote?.cardPaymentsAvailable} value={value} checked={paymentMethod === value} onChange={() => setPaymentMethod(value)} /><span><strong>{label}</strong><span className="mt-1 block text-xs text-muted-foreground">{value === "stripe" && !quote?.cardPaymentsAvailable ? "Card payments are currently unavailable. Please choose Cash on Delivery." : hint}</span></span></label>)}
                        </fieldset>
                        {quoteBusy && <p role="status" className="mt-5 text-sm">Checking prices and stock…</p>}
                        {!quote && !quoteBusy && <button className="mt-5 text-sm underline" onClick={() => setStep(1)}>Review your details and retry</button>}
                        <button onClick={placeOrder} disabled={busy || quoteBusy || !quote} className="mt-6 w-full rounded-lg bg-primary px-5 py-3 text-sm font-semibold text-primary-foreground disabled:opacity-50">{busy ? "Processing…" : quoteBusy ? "Checking totals…" : !quote ? "Review checkout details" : paymentMethod === "stripe" ? "Continue to secure payment" : "Place order · " + money(quote.grandTotal)}</button>
                        <p className="mt-4 text-xs leading-relaxed text-muted-foreground">Prices and stock are checked again when you place the order. Read our <Link href="/shipping-returns" className="underline">shipping and returns information</Link>.</p>
                    </div>}
                </section>
                <aside className="rounded-2xl border border-border bg-card p-5 sm:p-6" aria-label="Order summary">
                    <h2 className="font-serif text-xl">Your bag</h2>
                    <ul className="mt-5 space-y-4">{items.map(item => <li key={item.id} className="flex gap-3"><Image src={item.image} alt="" width={56} height={68} className="rounded-md object-cover" /><div className="min-w-0 text-sm"><p className="font-medium">{item.name}</p><p className="mt-1 text-xs text-muted-foreground">{item.size} · {item.color} · Qty {item.quantity}</p><p className="mt-1">{money((quote?.items.find(row => row.productId === item.productId)?.price ?? item.price) * item.quantity)}</p></div></li>)}</ul>
                    <dl className="mt-5 space-y-3 border-t border-border pt-5 text-sm">
                        <div className="flex justify-between"><dt>Subtotal</dt><dd>{money(quote?.subtotal ?? subtotal)}</dd></div>
                        <div className="flex justify-between"><dt>Shipping</dt><dd>{quote ? money(quote.shippingFee) : "Calculated next"}</dd></div>
                        <div className="flex justify-between"><dt>Estimated tax{quote ? ` (${quote.taxRate * 100}%)` : ""}</dt><dd>{quote ? money(quote.taxes) : "Calculated next"}</dd></div>
                        {quote && <div className="flex justify-between border-t border-border pt-3 font-semibold"><dt>Total</dt><dd>{money(quote.grandTotal)}</dd></div>}
                    </dl>
                </aside>
            </div>}
        </div>
    </Frontendlayout>;
}
