import type { Metadata } from "next";
import Link from "next/link";
import "./globals.css";

export const metadata: Metadata = {
  title: "פוקי-אוסף | מנהל קלפי פוקימון",
  description: "האוסף האישי של קלפי פוקימון עם סורק AI חכם",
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
      <body className="min-h-screen bg-gradient-to-b from-sky-100 via-blue-50 to-amber-50 text-slate-900 antialiased">
        <header className="sticky top-0 z-10 border-b-4 border-amber-400 bg-red-600 shadow-md">
          <nav className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-3 px-4 py-3">
            <Link
              href="/"
              className="flex items-center gap-2 text-xl font-black text-white drop-shadow"
            >
              <svg viewBox="0 0 32 32" className="h-8 w-8" aria-hidden="true">
                <circle cx="16" cy="16" r="15" fill="#fff" stroke="#1e293b" strokeWidth="2" />
                <path d="M1 16a15 15 0 0 1 30 0z" fill="#ef4444" stroke="#1e293b" strokeWidth="2" />
                <rect x="1" y="14" width="30" height="4" fill="#1e293b" />
                <circle cx="16" cy="16" r="5" fill="#fff" stroke="#1e293b" strokeWidth="2.5" />
              </svg>
              <span>פוקי-אוסף</span>
            </Link>
            <div className="flex flex-wrap items-center gap-2 text-sm font-bold">
              {navItems.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  className="rounded-full bg-white/95 px-4 py-1.5 text-slate-900 shadow-sm transition hover:bg-amber-300"
                >
                  {item.label}
                </Link>
              ))}
            </div>
          </nav>
        </header>
        <main className="mx-auto max-w-5xl px-4 py-8">{children}</main>
      </body>
    </html>
  );
}
