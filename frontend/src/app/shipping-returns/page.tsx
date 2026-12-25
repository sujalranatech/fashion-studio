import Link from "next/link";
import { Frontendlayout } from "../components/layouts/FrontendLayout";
export default function ShippingReturns() {
  return <Frontendlayout><article className="mx-auto max-w-3xl py-12">
    <h1 className="font-serif text-4xl">Shipping & returns</h1>
    <section className="mt-8 space-y-3"><h2 className="font-serif text-2xl">Delivery options</h2><p>Standard delivery costs ₹150, with free standard shipping on orders above ₹1,999. Express delivery costs ₹199.</p><p className="text-muted-foreground">Estimated delivery is 4–7 business days for standard shipping and 2–3 business days for express shipping. These are estimates; timing depends on your location and order availability.</p><p>The checkout shows the final shipping charge and estimated tax before you place an order.</p></section>
    <section className="mt-8 space-y-3"><h2 className="font-serif text-2xl">Returns and exchanges</h2><p>Contact the store with your order number, the item name, and the reason for your request. Include photos if an item arrived damaged or differs from your order.</p><p className="text-muted-foreground">The store will confirm return eligibility, any applicable costs, and return instructions. Please wait for those instructions before sending an item back.</p><Link className="inline-block underline" href="/contact">Contact the store</Link></section>
    <section className="mt-8 space-y-3"><h2 className="font-serif text-2xl">Payment and order confirmation</h2><p>Cash on Delivery orders remain unpaid until payment is collected. Card payments are confirmed only after verification by the payment provider. Keep the order number shown on your confirmation page.</p></section>
  </article></Frontendlayout>;
}
