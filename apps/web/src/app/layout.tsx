import type { Metadata } from "next";
import Link from "next/link";
import "./globals.css";

export const metadata: Metadata = {
  title: "מנהל אוסף קלפי פוקימון",
  description: "ניהול ומעקב אחרי אוסף קלפי פוקימון אישי בענן",
};

const navItems = [
  { href: "/", label: "בית" },
  { href: "/collection", label: "האוסף שלי" },
  { href: "/add", label: "הוספת קלף" },
  { href: "/wishlist", label: "רשימת משאלות" },
];

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="he" dir="rtl">
      <body className="min-h-screen bg-slate-950 text-slate-100 antialiased">
        <header className="sticky top-0 z-10 border-b border-slate-800 bg-slate-900/90 backdrop-blur">
          <nav className="mx-auto flex max-w-5xl items-center justify-between px-4 py-3">
            <Link href="/" className="text-lg font-bold text-amber-400">
              אוסף פוקימון
            </Link>
            <div className="flex items-center gap-4 text-sm">
              {navItems.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  className="text-slate-300 transition hover:text-white"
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
