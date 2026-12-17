import Link from "next/link";

const quickActions = [
  {
    href: "/collection",
    title: "האוסף שלי",
    desc: "צפייה, חיפוש וסינון של כל הקלפים שכבר נמצאים באוסף.",
  },
  {
    href: "/add",
    title: "הוספת קלף חדש",
    desc: "הוספה מהירה של קלף לפי שם, סט, נדירות ומצב.",
  },
  {
    href: "/wishlist",
    title: "רשימת משאלות",
    desc: "מעקב אחרי קלפים שתרצה להשיג בהמשך.",
  },
];

export default function HomePage() {
  return (
    <div className="space-y-8">
      <section className="space-y-2 text-center sm:text-right">
        <h1 className="text-3xl font-bold sm:text-4xl">מנהל אוסף קלפי פוקימון</h1>
        <p className="text-slate-400">
          כל הקלפים, הסטים והמעקב במקום אחד.
        </p>
      </section>

      <section className="grid gap-4 sm:grid-cols-3">
        {quickActions.map((card) => (
          <Link
            key={card.href}
            href={card.href}
            className="rounded-xl border border-slate-800 bg-slate-900 p-5 transition hover:border-amber-400/60"
          >
            <h2 className="text-lg font-semibold text-white">{card.title}</h2>
            <p className="mt-2 text-sm text-slate-400">{card.desc}</p>
          </Link>
        ))}
      </section>
    </div>
  );
}
