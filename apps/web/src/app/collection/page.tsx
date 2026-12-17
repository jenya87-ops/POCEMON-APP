"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";

type CardItem = {
  id: string;
  name: string;
  set_name: string;
  card_number: string;
  rarity: string;
  condition: string;
  quantity: number;
  price_ils: number;
  image_url?: string;
};

export default function CollectionPage() {
  const [cards, setCards] = useState<CardItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  const [rarityFilter, setRarityFilter] = useState("ALL");

  useEffect(() => {
    async function loadCards() {
      const { data, error: fetchError } = await supabase
        .from("cards")
        .select("*")
        .order("created_at", { ascending: false });

      if (fetchError) {
        setError(fetchError.message);
      } else {
        setCards((data as CardItem[]) || []);
      }
      setLoading(false);
    }

    loadCards();
  }, []);

  async function handleDelete(id: string) {
    const { error: deleteError } = await supabase
      .from("cards")
      .delete()
      .eq("id", id);

    if (deleteError) {
      setError(deleteError.message);
      return;
    }

    setCards((prev) => prev.filter((card) => card.id !== id));
  }

  const filtered = cards.filter((card) => {
    const matchesSearch =
      card.name.toLowerCase().includes(search.toLowerCase()) ||
      (card.set_name || "").toLowerCase().includes(search.toLowerCase());
    const matchesRarity =
      rarityFilter === "ALL" || card.rarity === rarityFilter;
    return matchesSearch && matchesRarity;
  });

  const totalQuantity = cards.reduce((sum, c) => sum + c.quantity, 0);
  const totalValueIls = cards.reduce(
    (sum, c) => sum + (Number(c.price_ils) || 0) * c.quantity,
    0
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-3xl border-4 border-blue-400 bg-white p-5 shadow-md">
        <div>
          <h1 className="text-2xl font-black text-blue-700">האוסף שלי 🃏</h1>
          <p className="text-sm font-bold text-slate-600">
            {cards.length} קלפים שונים · {totalQuantity} יחידות
          </p>
          <p className="mt-1 text-base font-black text-emerald-600">
            שווי האוסף המשוער: ₪{totalValueIls.toLocaleString("he-IL")}
          </p>
        </div>
        <Link
          href="/add"
          className="rounded-2xl bg-amber-400 px-5 py-2.5 text-sm font-black text-slate-900 shadow hover:bg-amber-300"
        >
          + סריקה והוספת קלף
        </Link>
      </div>

      {error && (
        <div className="rounded-2xl border-2 border-rose-500 bg-rose-100 p-3 text-sm font-bold text-rose-900">
          שגיאה בטעינה: {error}
        </div>
      )}

      <div className="grid gap-3 sm:grid-cols-3">
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="חיפוש לפי שם או סט..."
          className="rounded-xl border-2 border-blue-200 bg-white px-4 py-2 text-sm font-medium text-slate-900 outline-none focus:border-amber-400 sm:col-span-2"
        />
        <select
          value={rarityFilter}
          onChange={(e) => setRarityFilter(e.target.value)}
          className="rounded-xl border-2 border-blue-200 bg-white px-4 py-2 text-sm font-medium text-slate-900 outline-none focus:border-amber-400"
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

      {loading ? (
        <p className="text-center font-bold text-slate-600">טוען קלפים מהענן...</p>
      ) : filtered.length === 0 ? (
        <div className="rounded-3xl border-4 border-dashed border-blue-300 bg-white p-10 text-center font-bold text-slate-600">
          אין עדיין קלפים להצגה.{" "}
          <Link href="/add" className="text-red-600 underline">
            סרוק את הקלף הראשון!
          </Link>
        </div>
      ) : (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((card) => (
            <div
              key={card.id}
              className="flex flex-col justify-between overflow-hidden rounded-3xl border-4 border-amber-300 bg-white p-4 shadow"
            >
              <div className="space-y-3">
                <div className="flex aspect-[3/4] w-full items-center justify-center overflow-hidden rounded-2xl bg-sky-50">
                  {card.image_url ? (
                    <img
                      src={card.image_url}
                      alt={card.name}
                      className="h-full w-full object-contain"
                    />
                  ) : (
                    <span className="text-5xl opacity-40">🃏</span>
                  )}
                </div>

                <div className="space-y-1">
                  <div className="flex items-start justify-between gap-2">
                    <h2 className="text-lg font-black text-slate-900">
                      {card.name}
                    </h2>
                    <span className="rounded-full bg-blue-100 px-2.5 py-0.5 text-xs font-black text-blue-700">
                      x{card.quantity}
                    </span>
                  </div>
                  <p className="text-sm font-semibold text-slate-600">
                    {card.set_name || "ללא סט"}{" "}
                    {card.card_number ? `· ${card.card_number}` : ""}
                  </p>
                  <p className="text-xs font-bold text-slate-500">
                    {card.rarity} · {card.condition}
                  </p>
                  <p className="pt-1 text-base font-black text-emerald-600">
                    ₪{Number(card.price_ils || 0).toLocaleString("he-IL")}
                  </p>
                </div>
              </div>

              <button
                onClick={() => handleDelete(card.id)}
                className="mt-4 self-start text-xs font-bold text-rose-600 hover:text-rose-500"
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
