"use client";

import Link from "next/link";
import { useState } from "react";
import { supabase } from "@/lib/supabase";

export default function AddCardPage() {
  const [name, setName] = useState("");
  const [cardSet, setCardSet] = useState("");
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
      set_name: cardSet.trim(),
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
    setCardSet("");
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
              value={cardSet}
              onChange={(e) => setCardSet(e.target.value)}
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
              className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-white outline-none focus:
