import type { Metadata } from "next";
import Link from "next/link";
import "./globals.css";

export const metadata: Metadata = {
  title: "אוסף קלפי פוקימון של ירדן",
  description: "אוסף קלפי פוקימון אישי של ירדן עם סורק AI חכם",
};

const navItems = [
  { href: "/", label: "בית" },
  { href: "/collection", label: "האוסף שלי" },
  { href: "/add", label: "סריקה והוספה" },
  { href: "/wishlist", label: "משאלות" },
];

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="he" dir="rtl">
      <body className="flex min-h-screen flex-col bg-gradient-to-b from-sky-200 via-blue-50 to-amber-100 text-slate-900 antialiased">
        <header className="sticky top-0 z-10 border-b-4 border-amber-400 bg-gradient-to-r from-red-600 via-red-500 to-red-600 shadow-lg">
          <nav className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-3 px-4 py-3">
            <Link
              href="/"
              className="flex items-center gap-2.5 text-lg font-black text-white drop-shadow sm:text-xl"
            >
              <svg viewBox="0 0 32 32" className="h-9 w-9 shrink-0 drop-shadow" aria-hidden="true">
                <circle cx="16" cy="16" r="15" fill="#fff" stroke="#1e293b" strokeWidth="2" />
                <path d="M1 16a15 15 0 0 1 30 0z" fill="#ef4444" stroke="#1e293b" strokeWidth="2" />
                <rect x="1" y="14" width="30" height="4" fill="#1e293b" />
                <circle cx="16" cy="16" r="5" fill="#fff" stroke="#1e293b" strokeWidth="2.5" />
              </svg>
              <span>אוסף קלפי פוקימון של ירדן</span>
            </Link>
            <div className="flex flex-wrap items-center gap-2 text-sm font-black">
              {navItems.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  className="rounded-full border-2 border-amber-300 bg-white px-3.5 py-1.5 text-slate-900 shadow-sm transition hover:-translate-y-0.5 hover:bg-amber-300"
                >
                  {item.label}
                </Link>
              ))}
            </div>
          </nav>
        </header>

        <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-6 sm:py-8">
          {children}
        </main>

        <footer className="py-4 text-center text-xs font-bold text-slate-500">
          אוסף קלפי פוקימון של ירדן ⚡
        </footer>
      </body>
    </html>
  );
}
