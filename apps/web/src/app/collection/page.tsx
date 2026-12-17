"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

type CardItem = {
  id: string;
  name: string;
  set: string;
  number: string;
  rarity: string;
  condition: string;
  quantity: number;
};

const STORAGE_KEY = "pokemon-cards";

export default function CollectionPage() {
  const [cards, setCards] = useState<CardItem[]>([]);
  const [search, setSearch] = useState("");
  const [rarityFilter, setRarityFilter] = useState("ALL");

  useEffect(() => {
    const saved: CardItem[] = JSON.parse(
      localStorage.getItem(STORAGE_KEY) || "[]"
    );
    setCards(saved);
  }, []);

  function handleDelete(id: string) {
    const updated = cards.filter((card) => card.id !== id);
    setCards(updated);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
  }

  const filtered = cards.filter((card) => {
    const matchesSearch =
      card.name.toLowerCase().includes(search.toLowerCase()) ||
      card.set.toLowerCase().includes(search.toLowerCase());
    const matchesRarity =
      rarityFilter === "ALL" || card.rarity === rarityFilter;
    return matchesSearch && matchesRarity;
  });

  const totalQuantity = cards.reduce((sum, c) => sum + c.quantity, 0);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold">האוסף שלי</h1>
          <p className="text-sm text-slate-400">
            {cards.length} קלפים שונים · {totalQuantity} יחידות סך הכול
          </p>
        </div>
        <Link
          href="/add"
          className="rounded-lg bg-amber-400 px-4 py-2 text-sm font-semibold text-slate-950 hover:bg-amber-300"
        >
          + הוספת קלף
        </Link>
      </div>

      <div className="grid gap-3 sm:grid-cols-3">
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="חיפוש לפי שם או סט..."
          className="rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-sm text-white outline-none focus:border-amber-400 sm:col-span-2"
        />
        <select
          value={rarityFilter}
          onChange={(e) => setRarityFilter(e.target.value)}
          className="rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-sm text-white outline-none focus:border-amber-400"
        >
          <option value="ALL">כל רמות הנדירות</option>
          <option value="Common">Common</option>
          <option value="Uncommon">Uncommon</option>
          <option value="Rare">Rare</option>
          <option value="Holo Rare">Holo Rare</option>
          <option value="Ultra Rare">Ultra Rare</option>
          <option value="Secret Rare">Secret Rare</option>
        </select>
      </div>

      {filtered.length === 0 ? (
        <div className="rounded-xl border border-dashed border-slate-700 p-10 text-center text-slate-400">
          אין עדיין קלפים להצגה.{" "}
          <Link href="/add" className="text-amber-400 underline">
            הוסף את הקלף הראשון
          </Link>
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((card) => (
            <div
              key={card.id}
              className="flex flex-col justify-between rounded-xl border border-slate-800 bg-slate-900 p-4"
            >
              <div className="space-y-1">
                <div className="flex items-start justify-between gap-2">
                  <h2 className="text-lg font-semibold text-white">
                    {card.name}
                  </h2>
                  <span className="rounded bg-slate-800 px-2 py-0.5 text-xs text-amber-300">
                    x{card.quantity}
                  </span>
                </div>
                <p className="text-sm text-slate-400">
                  {card.set || "ללא סט"} {card.number ? `· ${card.number}` : ""}
                </p>
                <p className="text-xs text-slate-300">
                  {card.rarity} · {card.condition}
                </p>
              </div>
              <button
                onClick={() => handleDelete(card.id)}
                className="mt-4 self-start text-xs text-rose-400 hover:text-rose-300"
              >
                הסר מהאוסף
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
