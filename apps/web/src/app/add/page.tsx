"use client";

import Link from "next/link";
import { useState } from "react";
import { supabase } from "@/lib/supabase";

const inputClass =
  "w-full rounded-xl border-2 border-blue-200 bg-white px-4 py-2.5 text-base font-medium text-slate-900 outline-none focus:border-amber-400";

function resizeImage(
  file: File,
  maxWidth: number,
  quality: number
): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error("שגיאה בקריאת הקובץ"));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error("שגיאה בטעינת התמונה"));
      img.onload = () => {
        const scale = Math.min(1, maxWidth / img.width);
        const canvas = document.createElement("canvas");
        canvas.width = Math.round(img.width * scale);
        canvas.height = Math.round(img.height * scale);
        const ctx = canvas.getContext("2d");
        if (!ctx) return reject(new Error("שגיאה בעיבוד התמונה"));
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        resolve(canvas.toDataURL("image/jpeg", quality));
      };
      img.src = String(reader.result);
    };
    reader.readAsDataURL(file);
  });
}

export default function AddCardPage() {
  const [name, setName] = useState("");
  const [cardSet, setCardSet] = useState("");
  const [cardNumber, setCardNumber] = useState("");
  const [rarity, setRarity] = useState("Common");
  const [condition, setCondition] = useState("Near Mint");
  const [quantity, setQuantity] = useState(1);
  const [priceIls, setPriceIls] = useState(0);
  const [imageUrl, setImageUrl] = useState("");
  const [scanning, setScanning] = useState(false);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function handleScanFile(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;

    setScanning(true);
    setError(null);
    setMessage(null);
    setSaved(false);

    try {
      const [scanDataUrl, thumbDataUrl] = await Promise.all([
        resizeImage(file, 1024, 0.82),
        resizeImage(file, 420, 0.72),
      ]);
      setImageUrl(thumbDataUrl);

      const imageBase64 = scanDataUrl.split(",")[1] || "";
      const res = await fetch("/api/scan", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ imageBase64, mimeType: "image/jpeg" }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "שגיאה בסריקה.");
      } else {
        if (data.name) setName(data.name);
        if (data.set_name) setCardSet(data.set_name);
        if (data.card_number) setCardNumber(data.card_number);
        if (data.rarity) setRarity(data.rarity);
        if (typeof data.price_ils === "number") setPriceIls(data.price_ils);
        if (data.image_url) {
          setImageUrl(data.image_url);
          setMessage("זיהיתי את הקלף וטענתי תמונה רשמית חדה! בדוק ולחץ שמירה.");
        } else {
          setMessage("זיהיתי את הקלף ושמרתי את הצילום! בדוק ולחץ שמירה.");
        }
      }
    } catch {
      setError("לא הצלחתי לסרוק את התמונה.");
    } finally {
      setScanning(false);
    }
  }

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
      price_ils: Math.max(0, priceIls),
      image_url: imageUrl.trim(),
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
    setPriceIls(0);
    setImageUrl("");
    setMessage(null);
    setSaved(true);
  }

  return (
    <div className="mx-auto max-w-xl space-y-6">
      <h1 className="text-center text-3xl font-black text-blue-700">
        סריקה והוספת קלף 📸
      </h1>

      <div className="rounded-3xl border-4 border-amber-400 bg-white p-5 text-center shadow-md">
        <label className="inline-block cursor-pointer rounded-2xl bg-amber-400 px-6 py-3 text-lg font-black text-slate-900 shadow transition hover:bg-amber-300">
          {scanning ? "סורק קלף עם AI..." : "צלם / העלה קלף לסריקה ✨"}
          <input
            type="file"
            accept="image/*"
            capture="environment"
            onChange={handleScanFile}
            disabled={scanning}
            className="hidden"
          />
        </label>
        {imageUrl && (
          <img
            src={imageUrl}
            alt="תצוגה מקדימה של הקלף"
            className="mx-auto mt-4 max-h-64 rounded-2xl border-2 border-slate-200 object-contain"
          />
        )}
      </div>

      {message && (
        <div className="rounded-2xl border-2 border-sky-400 bg-sky-100 p-3 text-sm font-bold text-sky-900">
          {message}
        </div>
      )}

      {saved && (
        <div className="rounded-2xl border-2 border-emerald-500 bg-emerald-100 p-3 text-sm font-bold text-emerald-900">
          יש! הקלף והתמונה נשמרו!{" "}
          <Link href="/collection" className="underline">
            לצפייה באוסף שלי
          </Link>
        </div>
      )}

      {error && (
        <div className="rounded-2xl border-2 border-rose-500 bg-rose-100 p-3 text-sm font-bold text-rose-900">
          {error}
        </div>
      )}

      <form
        onSubmit={handleSubmit}
        className="space-y-4 rounded-3xl border-4 border-blue-400 bg-white p-5 shadow-md"
      >
        <div>
          <label className="mb-1 block text-sm font-bold text-slate-700">
            שם הקלף *
          </label>
          <input
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="לדוגמה: Pikachu"
            className={inputClass}
          />
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-sm font-bold text-slate-700">
              סט (Set)
            </label>
            <input
              value={cardSet}
              onChange={(e) => setCardSet(e.target.value)}
              placeholder="Silver Tempest"
              className={inputClass}
            />
          </div>
          <div>
            <label className="mb-1 block text-sm font-bold text-slate-700">
              מספר קלף
            </label>
            <input
              value={cardNumber}
              onChange={(e) => setCardNumber(e.target.value)}
              placeholder="118/195"
              className={inputClass}
            />
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-sm font-bold text-slate-700">
              נדירות
            </label>
            <select
              value={rarity}
              onChange={(e) => setRarity(e.target.value)}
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
            <label className="mb-1 block text-sm font-bold text-slate-700">
              מצב
            </label>
            <select
              value={condition}
              onChange={(e) => setCondition(e.target.value)}
              className={inputClass}
            >
              <option value="Mint">Mint</option>
              <option value="Near Mint">Near Mint</option>
              <option value="Lightly Played">Lightly Played</option>
              <option value="Played">Played</option>
            </select>
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-sm font-bold text-slate-700">
              כמות
            </label>
            <input
              type="number"
              min={1}
              value={quantity}
              onChange={(e) => setQuantity(Number(e.target.value))}
              className={inputClass}
            />
          </div>
          <div>
            <label className="mb-1 block text-sm font-bold text-slate-700">
              שווי משוער בשקלים (₪)
            </label>
            <input
              type="number"
              min={0}
              value={priceIls}
              onChange={(e) => setPriceIls(Number(e.target.value))}
              className={inputClass}
            />
          </div>
        </div>

        <div>
          <label className="mb-1 block text-sm font-bold text-slate-700">
            קישור לתמונה מהאינטרנט (לא חובה אם צילמת)
          </label>
          <input
            value={imageUrl}
            onChange={(e) => setImageUrl(e.target.value)}
            placeholder="https://..."
            className={inputClass}
          />
        </div>

        <button
          type="submit"
          disabled={saving}
          className="w-full rounded-2xl bg-red-600 px-4 py-3 text-lg font-black text-white shadow transition hover:bg-red-500 disabled:opacity-60"
        >
          {saving ? "שומר..." : "שמור קלף באוסף!"}
        </button>
      </form>
    </div>
  );
}
