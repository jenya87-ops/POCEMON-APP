"use client";

import Link from "next/link";
import { useState } from "react";
import { supabase } from "@/lib/supabase";

export default function AddCardPage() {
  const [name, setName] = useState("");
  const [setName, setSetName] = useState("");
  const [cardNumber, setCardNumber] = useState("");
  const [rarity, setRarity] = useState("Common");
  const [condition, setCondition] = useState("Near Mint");
  const [quantity, setQuantity] = useState(1);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!name.trim()) return;

    setSaving(true);
    setSaved(false);
    setError(null);

    const { error: insertError } = await supabase.from("cards").insert({
      name: name.trim(),
      set_name: setName.trim(),
      card_number: cardNumber.trim(),
      rarity,
      condition,
      quantity: Math.max(1, quantity),
    });

    setSaving(false);

    if (insertError) {
      setError(insertError.message);
      return;
    }

    setName("");
    setSetName("");
    setCardNumber("");
    setQuantity(1);
    setSaved(true);
  }

  return (
    <div className="mx-auto max-w-xl space-y-6">
      <h1 className="text-2xl font-bold">הוספת קלף חדש</h1>

      {saved && (
        <div className="rounded-lg border border-emerald-700 bg-emerald-950/60 p-3 text-sm text-emerald-200">
          הקלף נשמר בענן!{" "}
          <Link href="/collection" className="underline">
            לצפייה באוסף
          </Link>
        </div>
      )}

      {error && (
        <div className="rounded-lg border border-rose-700 bg-rose-950/60 p-3 text-sm text-rose-200">
          שגיאה בשמירה: {error}
        </div>
      )}

      <form
        onSubmit={handleSubmit}
        className="space-y-4 rounded-xl border border-slate-800 bg-slate-900 p-5"
      >
        <div>
          <label className="mb-1 block text-sm text-slate-300">שם הקלף *</label>
          <input
            required
            value={name}
            onChange={(e) => {
              setName(e.target.value);
              setSaved(false);
            }}
            placeholder="לדוגמה: Charizard"
            className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-white outline-none focus:border-amber-400"
          />
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-sm text-slate-300">סט (Set)</label>
            <input
              value={setName}
              onChange={(e) => setSetName(e.target.value)}
              placeholder="לדוגמה: Scarlet & Violet"
              className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-white outline-none focus:border-amber-400"
            />
          </div>
          <div>
            <label className="mb-1 block text-sm text-slate-300">מספר קלף</label>
            <input
              value={cardNumber}
              onChange={(e) => setCardNumber(e.target.value)}
              placeholder="לדוגמה: 006/165"
              className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-white outline-none focus:border-amber-400"
            />
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-3">
          <div>
            <label className="mb-1 block text-sm text-slate-300">נדירות</label>
            <select
              value={rarity}
              onChange={(e) => setRarity(e.target.value)}
              className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-white outline-none focus:border-amber-400"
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
            <label className="mb-1 block text-sm text-slate-300">מצב</label>
            <select
              value={condition}
              onChange={(e) => setCondition(e.target.value)}
              className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-white outline-none focus:border-amber-400"
            >
              <option value="Mint">Mint</option>
              <option value="Near Mint">Near Mint</option>
              <option value="Lightly Played">Lightly Played</option>
              <option value="Played">Played</option>
            </select>
          </div>
          <div>
            <label className="mb-1 block text-sm text-slate-300">כמות</label>
            <input
              type="number"
              min={1}
              value={quantity}
              onChange={(e) => setQuantity(Number(e.target.value))}
              className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-white outline-none focus:border-amber-400"
            />
          </div>
        </div>

        <button
          type="submit"
          disabled={saving}
          className="w-full rounded-lg bg-amber-400 px-4 py-2.5 font-semibold text-slate-950 transition hover:bg-amber-300 disabled:opacity-60"
        >
          {saving ? "שומר..." : "שמור קלף באוסף"}
        </button>
      </form>
    </div>
  );
}
