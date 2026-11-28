import Link from 'next/link';

export default function NotFound() {
  return (
    <main className="mx-auto flex w-full max-w-3xl flex-col gap-4 px-[max(1rem,env(safe-area-inset-left))] py-24">
      <h1 className="text-4xl font-semibold tracking-tight">Page not found</h1>
      <p>This page does not exist, or it moved when the portfolio was rebuilt.</p>
      <p>
        <Link href="/">Go to the portfolio</Link>
      </p>
    </main>
  );
}
