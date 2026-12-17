import { NextResponse } from "next/server";

const ALLOWED_RARITIES = [
  "Common",
  "Uncommon",
  "Rare",
  "Holo Rare",
  "Ultra Rare",
  "Secret Rare",
];

export async function POST(req: Request) {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return NextResponse.json(
      { error: "חסר מפתח GEMINI_API_KEY בהגדרות Vercel." },
      { status: 500 }
    );
  }

  try {
    const { imageBase64, mimeType } = (await req.json()) as {
      imageBase64?: string;
      mimeType?: string;
    };

    if (!imageBase64) {
      return NextResponse.json(
        { error: "לא נשלחה תמונה לסריקה." },
        { status: 400 }
      );
    }

    const prompt =
      'Identify this Pokemon TCG card. Return ONLY valid JSON with keys: "name" (English Pokemon/card name), "set_name" (set name if visible else ""), "card_number" (e.g. "006/165" if visible else ""), "rarity" (one of: Common, Uncommon, Rare, Holo Rare, Ultra Rare, Secret Rare), "price_ils" (rough estimated market value for an ungraded Near Mint copy in Israeli Shekels as a number, or 0 if unsure).';

    const res = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent?key=${apiKey}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          contents: [
            {
              parts: [
                { text: prompt },
                {
                  inline_data: {
                    mime_type: mimeType || "image/jpeg",
                    data: imageBase64,
                  },
                },
              ],
            },
          ],
          generationConfig: {
            responseMimeType: "application/json",
          },
        }),
      }
    );

    const data = await res.json();
    if (!res.ok) {
      return NextResponse.json(
        { error: data?.error?.message || "שגיאה בקריאה ל-Gemini API." },
        { status: 500 }
      );
    }

    const rawText = data?.candidates?.[0]?.content?.parts?.[0]?.text || "{}";
    const parsed = JSON.parse(rawText) as {
      name?: string;
      set_name?: string;
      card_number?: string;
      rarity?: string;
      price_ils?: number;
    };

    const rarity = ALLOWED_RARITIES.includes(parsed.rarity || "")
      ? parsed.rarity
      : "Common";
    const priceIls = Math.max(0, Number(parsed.price_ils) || 0);

    return NextResponse.json({
      name: parsed.name || "",
      set_name: parsed.set_name || "",
      card_number: parsed.card_number || "",
      rarity,
      price_ils: Math.round(priceIls),
    });
  } catch {
    return NextResponse.json(
      { error: "לא הצלחתי לזהות את הקלף. נסה תמונה ברורה יותר באור טוב." },
      { status: 500 }
    );
  }
}
