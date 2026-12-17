import Link from "next/link";

const quickActions = [
  {
    href: "/add",
    emoji: "📸",
    title: "סרוק או הוסף קלף",
    desc: "צלם קלף וה-AI יזהה את השם, הסט והנדירות!",
    color: "from-amber-300 to-yellow-400 border-amber-500",
  },
  {
    href: "/collection",
    emoji: "🃏",
    title: "האוסף שלי",
    desc: "כל הקלפים שלך במקום אחד עם חיפוש וסינון.",
    color: "from-sky-300 to-blue-400 border-blue-500",
  },
  {
    href: "/wishlist",
    emoji: "⭐",
    title: "רשימת משאלות",
    desc: "הקלפים הכי שווים שתרצה להשיג בהמשך!",
    color: "from-rose-300 to-red-400 border-red-500",
  },
];

export default function HomePage() {
  return (
    <div className="space-y-8">
      <section className="rounded-3xl border-4 border-blue-500 bg-white p-6 text-center shadow-lg">
        <h1 className="text-3xl font-black text-blue-700 sm:text-4xl">
          ברוכים הבאים לפוקי-אוסף! ⚡
        </h1>
        <p className="mt-2 text-lg font-medium text-slate-600">
          צלם קלפים, שמור את האוסף שלך וראה איזה קלפים נדירים יש לך!
        </p>
      </section>

      <section className="grid gap-5 sm:grid-cols-3">
        {quickActions.map((card) => (
          <Link
            key={card.href}
            href={card.href}
            className={`rounded-3xl border-4 bg-gradient-to-b p-6 text-center shadow-md transition hover:-translate-y-1 hover:shadow-xl ${card.color}`}
          >
            <div className="text-5xl">{card.emoji}</div>
            <h2 className="mt-3 text-xl font-black text-slate-900">
              {card.title}
            </h2>
            <p className="mt-2 text-sm font-semibold text-slate-800">
              {card.desc}
            </p>
          </Link>
        ))}
      </section>
    </div>
  );
}
