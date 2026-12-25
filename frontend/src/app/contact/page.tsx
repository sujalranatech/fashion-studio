'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { Frontendlayout } from '../components/layouts/FrontendLayout';
type Profile = { companyName?: string; email?: string; mobileNumber?: string; address?: string; pincode?: string };
export default function ContactPage() {
    const [profile, setProfile] = useState<Profile>({});
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [retry, setRetry] = useState(0);
    useEffect(() => {
        let active = true; setLoading(true); setError('');
        fetch('/api/store-profile').then(async response => {
            const result = await response.json();
            if (!response.ok || !result.isOk) throw new Error(result.message || 'Contact details are temporarily unavailable.');
            if (active) setProfile(result.data);
        }).catch(error => { if (active) setError(error.message); }).finally(() => { if (active) setLoading(false); });
        return () => { active = false; };
    }, [retry]);
    return <Frontendlayout><article className="mx-auto max-w-3xl py-12">
        <h1 className="font-serif text-4xl">Contact the studio</h1><p className="mt-4 text-muted-foreground">For questions about an order, include your order number and the item name. Never send your password or card details.</p>
        {loading ? <p className="mt-8" role="status">Loading contact details…</p> : error ? <div role="alert" className="mt-8"><p>{error}</p><button onClick={() => setRetry(value => value + 1)} className="mt-3 underline">Try again</button></div> :
        <div className="mt-8 grid gap-5 sm:grid-cols-2">
            {profile.email && <section className="rounded-xl border border-border p-6"><h2 className="font-semibold">Email</h2><a className="mt-3 block break-all underline" href={`mailto:${profile.email}`}>{profile.email}</a></section>}
            {profile.mobileNumber && <section className="rounded-xl border border-border p-6"><h2 className="font-semibold">Phone</h2><a className="mt-3 block underline" href={`tel:+91${profile.mobileNumber}`}>+91 {profile.mobileNumber}</a></section>}
            {profile.address && <section className="rounded-xl border border-border p-6 sm:col-span-2"><h2 className="font-semibold">{profile.companyName || 'Studio address'}</h2><p className="mt-3 text-muted-foreground">{profile.address} {profile.pincode}</p></section>}
            {!profile.email && !profile.mobileNumber && <p className="rounded-xl border border-border p-6 text-sm sm:col-span-2">The store’s contact details have not been added yet. Please check back before placing an order.</p>}
        </div>}
        <div className="mt-10 flex flex-wrap gap-5 text-sm"><Link className="underline" href="/shipping-returns">Shipping & returns</Link><Link className="underline" href="/size-guide">Size guide</Link></div>
    </article></Frontendlayout>;
}
