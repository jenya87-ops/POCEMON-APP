import Link from "next/link";

const quickActions = [
  {
    href: "/add",
    emoji: "📸",
    image: "",
    title: "סרוק או הוסף קלף",
    desc: "צלם קלף וה-AI יזהה את השם, הסט, המחיר והתמונה!",
    style: "from-amber-300 to-yellow-400 border-amber-500",
  },
  {
    href: "/collection",
    emoji: "",
    image:
      "https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/150.png",
    title: "האוסף שלי",
    desc: "כל הקלפים של ירדן במקום אחד עם חיפוש, תמונות ושווי!",
    style: "from-sky-300 to-blue-400 border-blue-600",
  },
  {
    href: "/wishlist",
    emoji: "⭐",
    image: "",
    title: "רשימת משאלות",
    desc: "הקלפים הכי מגניבים שירדן רוצה להשיג בהמשך!",
    style: "from-rose-300 to-red-400 border-red-600",
  },
];

export default function HomePage() {
  return (
    <div className="space-y-8">
      <section className="relative overflow-hidden rounded-3xl border-4 border-blue-600 bg-white p-6 text-center shadow-xl sm:p-8">
        <div className="mx-auto mb-3 flex h-16 w-16 items-center justify-center rounded-full border-4 border-amber-400 bg-red-600 text-3xl shadow-md">
          ⚡
        </div>
        <h1 className="text-3xl font-black text-blue-700 sm:text-4xl">
          אוסף קלפי פוקימון של ירדן
        </h1>
        <p className="mx-auto mt-2 max-w-md text-base font-bold text-slate-600 sm:text-lg">
          צלם קלפים, בנה את האוסף הכי שווה, וגלה איזה קלפים נדירים יש לך!
        </p>
        <Link
          href="/add"
          className="mt-5 inline-block rounded-2xl border-b-4 border-amber-600 bg-amber-400 px-7 py-3 text-lg font-black text-slate-900 shadow-md transition hover:bg-amber-300"
        >
          סרוק קלף חדש 📸
        </Link>
      </section>

      <section className="grid gap-5 sm:grid-cols-3">
        {quickActions.map((card) => (
          <Link
            key={card.href}
            href={card.href}
            className={`rounded-3xl border-4 bg-gradient-to-b p-6 text-center shadow-lg transition hover:-translate-y-1.5 hover:shadow-xl ${card.style}`}
          >
            {card.image ? (
              <img
                src={card.image}
                alt={card.title}
                className="mx-auto h-20 w-20 object-contain drop-shadow-md"
              />
            ) : (
              <div className="text-5xl drop-shadow">{card.emoji}</div>
            )}
            <h2 className="mt-3 text-xl font-black text-slate-900">
              {card.title}
            </h2>
            <p className="mt-2 text-sm font-bold text-slate-800">
              {card.desc}
            </p>
          </Link>
        ))}
      </section>
    </div>
  );
}
