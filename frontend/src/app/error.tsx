'use client';
export default function ErrorPage({ reset }: { reset: () => void }) {
  return <main className="mx-auto max-w-xl px-6 py-24 text-center"><h1 className="font-serif text-3xl">We couldn’t load this page</h1><p className="mt-4 text-sm text-muted-foreground">Please try again in a moment.</p><button className="mt-6 rounded-lg bg-primary px-6 py-3 text-primary-foreground" onClick={reset}>Try again</button></main>;
}
