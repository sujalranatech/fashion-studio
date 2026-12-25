'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { Frontendlayout } from '../components/layouts/FrontendLayout';
export default function Account() {
  const [user, setUser] = useState<{ name: string; email: string } | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [retry, setRetry] = useState(0);
  useEffect(() => {
    let active = true; setLoading(true); setError('');
    fetch('/api/auth/session').then(async response => {
      const payload = await response.json();
      if (response.status !== 401 && !response.ok) throw new Error(payload.message);
      if (active) setUser(payload.user || null);
    }).catch(error => { if (active) setError(error.message); }).finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [retry]);
  async function logout() {
    setLoading(true);
    try {
      const response = await fetch('/api/auth/logout', { method: 'POST' });
      if (!response.ok) throw new Error('Could not sign out. Please try again.');
      localStorage.removeItem('fashion_customer'); setUser(null);
    } catch (error) { setError(error instanceof Error ? error.message : 'Could not sign out.'); }
    finally { setLoading(false); }
  }
  return <Frontendlayout><section className="mx-auto max-w-xl py-16"><h1 className="font-serif text-3xl">Your account</h1>
    {loading ? <p role="status" className="mt-6">Checking your session…</p> : error ? <div role="alert" className="mt-6"><p>{error}</p><button className="mt-4 underline" onClick={() => setRetry(value => value + 1)}>Try again</button></div> : user ? <div className="mt-6 rounded-xl border border-border p-6"><h2 className="text-xl">{user.name}</h2><p className="mt-2 text-muted-foreground">{user.email}</p><button className="mt-5 underline" onClick={logout}>Sign out</button></div> : <p className="mt-6">Please <Link className="underline" href="/sign-in">sign in or create an account</Link> to continue.</p>}
  </section></Frontendlayout>;
}
