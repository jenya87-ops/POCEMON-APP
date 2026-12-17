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
      <h1 className="text-2xl font-bold">רשימת משאלות</h1>

      {error && (
        <div className="rounded-lg border border-rose-700 bg-rose-950/60 p-3 text-sm text-rose-200">
          שגיאה: {error}
        </div>
      )}

      <form
        onSubmit={handleAdd}
        className="grid gap-3 rounded-xl border border-slate-800 bg-slate-900 p-4 sm:grid-cols-3"
      >
        <input
          required
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="שם הקלף"
          className="rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white outline-none focus:border-amber-400"
        />
        <input
          value={note}
          onChange={(e) => setNote(e.target.value)}
          placeholder="הערה / מחיר יעד"
          className="rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white outline-none focus:border-amber-400"
        />
        <button
          type="submit"
          className="rounded-lg bg-amber-400 px-4 py-2 text-sm font-semibold text-slate-950 hover:bg-amber-300"
        >
          הוסף למשאלות
        </button>
      </form>

      {loading ? (
        <p className="text-sm text-slate-400">טוען רשימה...</p>
      ) : items.length === 0 ? (
        <p className="text-sm text-slate-400">רשימת המשאלות שלך ריקה כרגע.</p>
      ) : (
        <ul className="space-y-2">
          {items.map((item) => (
            <li
              key={item.id}
              className="flex items-center justify-between rounded-lg border border-slate-800 bg-slate-900 px-4 py-3"
            >
              <div>
                <p className="font-medium text-white">{item.name}</p>
                {item.note && (
                  <p className="text-xs text-slate-400">{item.note}</p>
                )}
              </div>
              <button
                onClick={() => handleDelete(item.id)}
                className="text-xs text-rose-400 hover:text-rose-300"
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
