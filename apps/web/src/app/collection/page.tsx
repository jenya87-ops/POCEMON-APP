"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";
import {
  CONDITION_LABELS,
  RARITY_LABELS,
  conditionLabel,
  rarityLabel,
} from "@/lib/labels";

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
      rarity: editingCard
