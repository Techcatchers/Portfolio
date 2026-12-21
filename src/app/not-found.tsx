import Link from 'next/link';

export default function NotFound() {
  return (
    <main className="wrap flex min-h-svh flex-col justify-center gap-4 py-24">
      <p className="eyebrow text-lime">404</p>
      <h1 className="text-[clamp(2.25rem,6vw,3.5rem)] leading-[1.05] font-extrabold tracking-[-0.03em]">
        Page not found
      </h1>
      <p className="max-w-[46ch] text-mist">
        This page does not exist, or it moved when the portfolio was rebuilt.
      </p>
      <p>
        <Link href="/" className="btn btn-lime">
          Go to the portfolio
        </Link>
      </p>
    </main>
  );
}
