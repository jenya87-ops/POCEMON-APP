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

const inputClass =
  "w-full rounded-xl border-2 border-blue-200 bg-white px-3 py-2 text-sm font-medium text-slate-900 outline-none focus:border-amber-400";

async function fetchOfficialCardImage(
  name: string,
  cardNumber: string
): Promise<string> {
  const cleanName = name.replace(/"/g, "").trim();
  const numPart = (cardNumber || "").split("/")[0]?.trim();
  const queries = numPart
    ? [`name:"${cleanName}" number:${numPart}`, `name:"${cleanName}"`]
    : [`name:"${cleanName}"`];

  for (const q of queries) {
    try {
      const url = `https://api.pokemontcg.io/v2/cards?q=${encodeURIComponent(q)}&pageSize=1`;
      const res = await fetch(url);
      if (!res.ok) continue;
      const json = await res.json();
      const img =
        json?.data?.[0]?.images?.large || json?.data?.[0]?.images?.small;
      if (img) return String(img);
    } catch {
      // ממשיך לשאילתה הבאה
    }
  }
  return "";
}

export default function CollectionPage() {
  const [cards, setCards] = useState<CardItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  const [rarityFilter, setRarityFilter] = useState("ALL");
  const [selectedCard, setSelectedCard] = useState<CardItem | null>(null);
  const [editingCard, setEditingCard] = useState<CardItem | null>(null);
  const [savingEdit, setSavingEdit] = useState(false);
  const [fetchingId, setFetchingId] = useState<string | null>(null);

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
    if (selectedCard?.id === id) setSelectedCard(null);
    if (editingCard?.id === id) setEditingCard(null);
  }

  async function handleSaveEdit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!editingCard || !editingCard.name.trim()) return;

    setSavingEdit(true);
    setError(null);

    const updatedFields = {
      name: editingCard.name.trim(),
      set_name: (editingCard.set_name || "").trim(),
      card_number: (editingCard.card_number || "").trim(),
      rarity: editingCard.rarity,
      condition: editingCard.condition,
      quantity: Math.max(1, Number(editingCard.quantity) || 1),
      price_ils: Math.max(0, Number(editingCard.price_ils) || 0),
      image_url: (editingCard.image_url || "").trim(),
    };

    const { error: updateError } = await supabase
      .from("cards")
      .update(updatedFields)
      .eq("id", editingCard.id);

    setSavingEdit(false);

    if (updateError) {
      setError(updateError.message);
      return;
    }

    const updatedCard: CardItem = { id: editingCard.id, ...updatedFields };
    setCards((prev) =>
      prev.map((c) => (c.id === editingCard.id ? updatedCard : c))
    );
    if (selectedCard?.id === editingCard.id) setSelectedCard(updatedCard);
    setEditingCard(null);
  }

  async function handleLoadImage(card: CardItem) {
    setFetchingId(card.id);
    setError(null);
    const imgUrl = await fetchOfficialCardImage(card.name, card.card_number);

    if (!imgUrl) {
      setError(`לא נמצאה תמונה רשמית עבור ${card.name}.`);
      setFetchingId(null);
      return;
    }

    const { error: updateError } = await supabase
      .from("cards")
      .update({ image_url: imgUrl })
      .eq("id", card.id);

    if (updateError) {
      setError(updateError.message);
    } else {
      setCards((prev) =>
        prev.map((c) => (c.id === card.id ? { ...c, image_url: imgUrl } : c))
      );
      if (selectedCard?.id === card.id) {
        setSelectedCard({ ...card, image_url: imgUrl });
      }
    }
    setFetchingId(null);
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
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-3xl border-4 border-blue-400 bg-white p-4 shadow-md">
        <div>
          <h1 className="text-2xl font-black text-blue-700">האוסף שלי 🃏</h1>
          <p className="text-sm font-bold text-slate-600">
            {cards.length} קלפים שונים · {totalQuantity} יחידות
          </p>
          <p className="mt-0.5 text-base font-black text-emerald-600">
            שווי האוסף המשוער: ₪{totalValueIls.toLocaleString("he-IL")}
          </p>
        </div>
        <Link
          href="/add"
          className="rounded-2xl border-b-4 border-amber-600 bg-amber-400 px-4 py-2 text-sm font-black text-slate-900 shadow hover:bg-amber-300"
        >
          + סריקה והוספה
        </Link>
      </div>

      {error && (
        <div className="rounded-2xl border-2 border-rose-500 bg-rose-100 p-3 text-sm font-bold text-rose-900">
          {error}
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
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4">
          {filtered.map((card) => (
            <div
              key={card.id}
              className="flex flex-col justify-between overflow-hidden rounded-2xl border-3 border-amber-300 bg-white p-2.5 shadow transition hover:shadow-md"
            >
              <div>
                <button
                  type="button"
                  onClick={() => setSelectedCard(card)}
                  className="flex aspect-[2.5/3.5] w-full cursor-pointer items-center justify-center overflow-hidden rounded-xl bg-sky-50"
                >
                  {card.image_url ? (
                    <img
                      src={card.image_url}
                      alt={card.name}
                      className="h-full w-full object-contain"
                    />
                  ) : (
                    <span className="text-4xl opacity-40">🃏</span>
                  )}
                </button>

                <div className="mt-2 space-y-0.5">
                  <div className="flex items-start justify-between gap-1">
                    <h2 className="truncate text-sm font-black text-slate-900">
                      {card.name}
                    </h2>
                    <span className="shrink-0 rounded-full bg-blue-100 px-1.5 py-0.5 text-[10px] font-black text-blue-700">
                      x{card.quantity}
                    </span>
                  </div>
                  <p className="truncate text-[11px] font-semibold text-slate-500">
                    {card.card_number || card.set_name || "ללא סט"}
                  </p>
                  <p className="text-sm font-black text-emerald-600">
                    ₪{Number(card.price_ils || 0).toLocaleString("he-IL")}
                  </p>
                </div>
              </div>

              <div className="mt-2 flex flex-wrap items-center justify-between gap-1">
                <button
                  type="button"
                  onClick={() => setEditingCard({ ...card })}
                  className="rounded-lg bg-amber-100 px-2 py-1 text-[11px] font-bold text-amber-800 hover:bg-amber-200"
                >
                  עריכה
                </button>
                {!card.image_url && (
                  <button
                    type="button"
                    disabled={fetchingId === card.id}
                    onClick={() => handleLoadImage(card)}
                    className="rounded-lg bg-sky-500 px-2 py-1 text-[11px] font-bold text-white hover:bg-sky-400 disabled:opacity-50"
                  >
                    {fetchingId === card.id ? "..." : "תמונה"}
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => handleDelete(card.id)}
                  className="text-[11px] font-bold text-rose-600 hover:text-rose-500"
                >
                  הסר
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {selectedCard && (
        <div
          onClick={() => setSelectedCard(null)}
          className="fixed inset-0 z-40 flex items-center justify-center bg-black/75 p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-sm rounded-3xl border-4 border-amber-400 bg-white p-4 shadow-2xl"
          >
            <div className="mb-2 flex items-center justify-between">
              <h2 className="text-xl font-black text-slate-900">
                {selectedCard.name}
              </h2>
              <button
                type="button"
                onClick={() => setSelectedCard(null)}
                className="rounded-full bg-slate-200 px-3 py-1 text-sm font-black text-slate-800 hover:bg-slate-300"
              >
                ✕
              </button>
            </div>

            <div className="flex aspect-[2.5/3.5] w-full items-center justify-center overflow-hidden rounded-2xl bg-sky-50">
              {selectedCard.image_url ? (
                <img
                  src={selectedCard.image_url}
                  alt={selectedCard.name}
                  className="h-full w-full object-contain"
                />
              ) : (
                <span className="text-6xl opacity-40">🃏</span>
              )}
            </div>

            <div className="mt-3 space-y-1 text-center">
              <p className="text-sm font-bold text-slate-600">
                {selectedCard.set_name || "ללא סט"}{" "}
                {selectedCard.card_number ? `· ${selectedCard.card_number}` : ""}
              </p>
              <p className="text-xs font-bold text-slate-500">
                {selectedCard.rarity} · {selectedCard.condition} · כמות:{" "}
                {selectedCard.quantity}
              </p>
              <p className="pt-1 text-lg font-black text-emerald-600">
                ₪{Number(selectedCard.price_ils || 0).toLocaleString("he-IL")}
              </p>
              <button
                type="button"
                onClick={() => {
                  setEditingCard({ ...selectedCard });
                  setSelectedCard(null);
                }}
                className="mt-2 w-full rounded-xl bg-amber-400 px-4 py-2 text-sm font-black text-slate-900 hover:bg-amber-300"
              >
                ערוך קלף זה
              </button>
            </div>
          </div>
        </div>
      )}

      {editingCard && (
        <div
          onClick={() => setEditingCard(null)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4"
        >
          <form
            onClick={(e) => e.stopPropagation()}
            onSubmit={handleSaveEdit}
            className="max-h-[90vh] w-full max-w-md space-y-3 overflow-y-auto rounded-3xl border-4 border-blue-500 bg-white p-5 shadow-2xl"
          >
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-black text-blue-700">עריכת קלף</h2>
              <button
                type="button"
                onClick={() => setEditingCard(null)}
                className="rounded-full bg-slate-200 px-3 py-1 text-sm font-black text-slate-800 hover:bg-slate-300"
              >
                ✕
              </button>
            </div>

            <div>
              <label className="mb-1 block text-xs font-bold text-slate-700">
                שם הקלף *
              </label>
              <input
                required
                value={editingCard.name}
                onChange={(e) =>
                  setEditingCard({ ...editingCard, name: e.target.value })
                }
                className={inputClass}
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="mb-1 block text-xs font-bold text-slate-700">
                  סט
                </label>
                <input
                  value={editingCard.set_name || ""}
                  onChange={(e) =>
                    setEditingCard({ ...editingCard, set_name: e.target.value })
                  }
                  className={inputClass}
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-bold text-slate-700">
                  מספר קלף
                </label>
                <input
                  value={editingCard.card_number || ""}
                  onChange={(e) =>
                    setEditingCard({
                      ...editingCard,
                      card_number: e.target.value,
                    })
                  }
                  className={inputClass}
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="mb-1 block text-xs font-bold text-slate-700">
                  נדירות
                </label>
                <select
                  value={editingCard.rarity}
                  onChange={(e) =>
                    setEditingCard({ ...editingCard, rarity: e.target.value })
                  }
                  className={inputClass}
                >
                  <option value="Common">Common</option>
                  <option value="Uncommon">Uncommon</option>
                  <option value="Rare">Rare</option>
                  <option value="Holo Rare">Holo Rare</option>
                  <option value="Ultra Rare">Ultra Rare</option>
                  <option value="Secret Rare">Secret Rare</option>
                </select>
              </div>
              <div>
                <label className="mb-1 block text-xs font-bold text-slate-700">
                  מצב
                </label>
                <select
                  value={editingCard.condition}
                  onChange={(e) =>
                    setEditingCard({
                      ...editingCard,
                      condition: e.target.value,
                    })
                  }
                  className={inputClass}
                >
                  <option value="Mint">Mint</option>
                  <option value="Near Mint">Near Mint</option>
                  <option value="Lightly Played">Lightly Played</option>
                  <option value="Played">Played</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="mb-1 block text-xs font-bold text-slate-700">
                  כמות
                </label>
                <input
                  type="number"
                  min={1}
                  value={editingCard.quantity}
                  onChange={(e) =>
                    setEditingCard({
                      ...editingCard,
                      quantity: Number(e.target.value),
                    })
                  }
                  className={inputClass}
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-bold text-slate-700">
                  שווי משוער (₪)
                </label>
                <input
                  type="number"
                  min={0}
                  value={editingCard.price_ils}
                  onChange={(e) =>
                    setEditingCard({
                      ...editingCard,
                      price_ils: Number(e.target.value),
                    })
                  }
                  className={inputClass}
                />
              </div>
            </div>

            <div>
              <label className="mb-1 block text-xs font-bold text-slate-700">
                קישור לתמונה
              </label>
              <input
                value={editingCard.image_url || ""}
                onChange={(e) =>
                  setEditingCard({ ...editingCard, image_url: e.target.value })
                }
                placeholder="https://..."
                className={inputClass}
              />
            </div>

            <div className="flex gap-2 pt-2">
              <button
                type="submit"
                disabled={savingEdit}
                className="flex-1 rounded-xl border-b-4 border-emerald-700 bg-emerald-500 px-4 py-2.5 text-sm font-black text-white hover:bg-emerald-400 disabled:opacity-60"
              >
                {savingEdit ? "שומר..." : "שמור שינויים"}
              </button>
              <button
                type="button"
                onClick={() => setEditingCard(null)}
                className="rounded-xl bg-slate-200 px-4 py-2.5 text-sm font-bold text-slate-800 hover:bg-slate-300"
              >
                ביטול
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
