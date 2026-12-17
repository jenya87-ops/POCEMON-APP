"use client";

import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";

type WishlistItem = {
  id: string;
  name: string;
  note: string;
};

export default function WishlistPage() {
  const [items, setItems] = useState<WishlistItem[]>([]);
  const [name, setName] = useState("");
  const [note, setNote] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function loadItems() {
      const { data, error: fetchError } = await supabase
        .from("wishlist")
        .select("*")
        .order("created_at", { ascending: false });

      if (fetchError) {
        setError(fetchError.message);
      } else {
        setItems((data as WishlistItem[]) || []);
      }
      setLoading(false);
    }

    loadItems();
  }, []);

  async function handleAdd(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!name.trim()) return;

    setError(null);
    const { data, error: insertError } = await supabase
      .from("wishlist")
      .insert({ name: name.trim(), note: note.trim() })
      .select()
      .single();

    if (insertError) {
      setError(insertError.message);
      return;
    }

    setItems((prev) => [data as WishlistItem, ...prev]);
    setName("");
    setNote("");
  }

  async function handleDelete(id: string) {
    const { error: deleteError } = await supabase
      .from("wishlist")
      .delete()
      .eq("id", id);

    if (deleteError) {
      setError(deleteError.message);
      return;
    }

    setItems((prev) => prev.filter((item) => item.id !== id));
  }

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div className="rounded-3xl border-4 border-red-500 bg-white p-5 text-center shadow-md">
        <h1 className="text-3xl font-black text-red-600">
          רשימת המשאלות של ירדן ⭐
        </h1>
        <p className="mt-1 text-sm font-bold text-slate-600">
          כתוב כאן את הקלפים שהכי תרצה להוסיף לאוסף!
        </p>
      </div>

      {error && (
        <div className="rounded-2xl border-2 border-rose-500 bg-rose-100 p-3 text-sm font-bold text-rose-900">
          שגיאה: {error}
        </div>
      )}

      <form
        onSubmit={handleAdd}
        className="grid gap-3 rounded-3xl border-4 border-amber-400 bg-white p-4 shadow-md sm:grid-cols-3"
      >
        <input
          required
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="שם הקלף (למשל Charizard)"
          className="rounded-xl border-2 border-blue-200 bg-white px-3 py-2.5 text-sm font-medium text-slate-900 outline-none focus:border-amber-400"
        />
        <input
          value={note}
          onChange={(e) => setNote(e.target.value)}
          placeholder="הערה / מחיר יעד"
          className="rounded-xl border-2 border-blue-200 bg-white px-3 py-2.5 text-sm font-medium text-slate-900 outline-none focus:border-amber-400"
        />
        <button
          type="submit"
          className="rounded-xl border-b-4 border-amber-600 bg-amber-400 px-4 py-2.5 text-sm font-black text-slate-900 shadow hover:bg-amber-300"
        >
          הוסף למשאלות ⭐
        </button>
      </form>

      {loading ? (
        <p className="text-center font-bold text-slate-600">טוען רשימה...</p>
      ) : items.length === 0 ? (
        <div className="rounded-3xl border-4 border-dashed border-amber-300 bg-white p-8 text-center font-bold text-slate-600">
          רשימת המשאלות ריקה כרגע — הוסף את הקלף החלומי הראשון!
        </div>
      ) : (
        <ul className="space-y-3">
          {items.map((item) => (
            <li
              key={item.id}
              className="flex items-center justify-between rounded-2xl border-3 border-amber-300 bg-white px-4 py-3 shadow"
            >
              <div>
                <p className="text-base font-black text-slate-900">
                  ⭐ {item.name}
                </p>
                {item.note && (
                  <p className="text-xs font-bold text-slate-500">{item.note}</p>
                )}
              </div>
              <button
                onClick={() => handleDelete(item.id)}
                className="rounded-lg bg-rose-100 px-3 py-1 text-xs font-bold text-rose-700 hover:bg-rose-200"
              >
                הסר
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
