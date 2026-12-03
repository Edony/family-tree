import Link from "next/link";

/** "/" is redirected to the landing page in next.config.ts; this is only a fallback. */
export default function HomePage() {
  return (
    <main style={{ padding: 40 }}>
      <Link href="/concepts-g/landing.html" prefetch={false}>
        Open Family Tree
      </Link>
    </main>
  );
}
