'use client';
import Image from "next/image";
import Link from "next/link";
import { Frontendlayout } from "../components/layouts/FrontendLayout";
import { useCart } from "../context/CartContext";
const money = (value: number) => new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR" }).format(value);
export default function CartPage() {
    const { items, updateQuantity, removeItem, clearCart, subtotal, isLoaded } = useCart();
    return <Frontendlayout><section className="py-8 sm:py-12">
        <h1 className="font-serif text-3xl sm:text-4xl">Your shopping bag</h1>
        {!isLoaded ? <p role="status" className="py-12">Loading your bag…</p> : !items.length ? <div className="my-10 rounded-2xl border border-border p-8 text-center"><p>Your bag is empty.</p><Link href="/shop" className="mt-5 inline-block underline">Browse the collection</Link></div> :
        <div className="mt-8 grid items-start gap-8 lg:grid-cols-[1fr_340px]">
            <div><ul className="divide-y divide-border rounded-2xl border border-border bg-card px-4 sm:px-6">{items.map(item => <li key={item.id} className="flex gap-4 py-6">
                <Image src={item.image} alt={item.name} width={90} height={112} className="h-28 w-20 rounded-lg object-cover sm:w-24" />
                <div className="min-w-0 flex-1"><Link className="font-medium" href={`/products/${item.productId}`}>{item.name}</Link><p className="mt-1 text-xs text-muted-foreground">{item.size} · {item.color}</p><p className="mt-2 text-sm">{money(item.price)}</p>
                    <div className="mt-3 flex flex-wrap items-center gap-4"><div className="inline-flex items-center rounded-lg border border-border"><button className="px-3 py-2" aria-label={`Decrease quantity of ${item.name}`} onClick={() => updateQuantity(item.id,-1)}>−</button><span className="px-2 text-sm" aria-live="polite">{item.quantity}</span><button className="px-3 py-2 disabled:opacity-40" disabled={item.quantity >= 99} aria-label={`Increase quantity of ${item.name}`} onClick={() => updateQuantity(item.id,1)}>+</button></div><button className="text-xs underline" onClick={() => removeItem(item.id)}>Remove</button></div>
                </div><span className="hidden text-sm font-semibold sm:block">{money(item.price * item.quantity)}</span>
            </li>)}</ul><button className="mt-4 text-sm text-muted-foreground underline" onClick={() => { if(window.confirm("Remove all items from your bag?"))clearCart(); }}>Empty bag</button></div>
            <aside className="rounded-2xl border border-border bg-card p-6"><h2 className="font-serif text-2xl">Order summary</h2><div className="mt-5 flex justify-between text-sm"><span>Estimated subtotal</span><strong>{money(subtotal)}</strong></div><p className="mt-4 text-xs leading-relaxed text-muted-foreground">Current prices, stock, shipping and estimated tax are checked at checkout. Standard shipping is free on orders above ₹1,999.</p><Link href="/checkout" className="mt-6 block rounded-lg bg-primary px-5 py-3 text-center text-sm font-semibold text-primary-foreground">Proceed to checkout</Link><Link href="/shipping-returns" className="mt-4 block text-center text-xs underline">Shipping & returns information</Link></aside>
        </div>}
    </section></Frontendlayout>;
}
