import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "מנהל אוסף קלפי פוקימון",
  description: "ניהול ומעקב אחרי אוסף קלפי פוקימון אישי בענן",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="he" dir="rtl">
      <body className="bg-slate-950 text-slate-100 antialiased">
        {children}
      </body>
    </html>
  );
}
