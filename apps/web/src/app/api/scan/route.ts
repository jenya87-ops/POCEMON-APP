import { NextResponse } from "next/server";

const ALLOWED_RARITIES = [
  "Common",
  "Uncommon",
  "Rare",
  "Holo Rare",
  "Ultra Rare",
  "Secret Rare",
];

async function findOfficialImage(name: string, cardNumber: string): Promise<string> {
  if (!name) return "";
  const cleanName = name.replace(/"/g, "").trim();
  const numPart = cardNumber.split("/")[0]?.trim();

  const queries = numPart
    ? [`name:"${cleanName}" number:${numPart}`, `name:"${cleanName}"`]
    : [`name:"${cleanName}"`];

  for (const q of queries) {
    try {
      const url = `https://api.pokemontcg.io/v2/cards?q=${encodeURIComponent(q)}&pageSize=1`;
      const res = await fetch(url, { signal: AbortSignal.timeout(5000) });
      if (!res.ok) continue;
      const json = await res.json();
      const img = json?.data?.[0]?.images?.large || json?.data?.[0]?.images?.small;
      if (img) return String(img);
    } catch {
      // ממשיכים לגיבוי
    }
  }
  return "";
}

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
      'Identify this Pokemon TCG card. Return ONLY valid JSON with keys: "name" (English Pokemon/card name), "set_name" (set name if visible else ""), "card_number" (e.g. "118/195" if visible else ""), "rarity" (one of: Common, Uncommon, Rare, Holo Rare, Ultra Rare, Secret Rare), "price_ils" (rough estimated market value for an ungraded Near Mint copy in Israeli Shekels as a number, or 0 if unsure).';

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

    const name = parsed.name || "";
    const cardNumber = parsed.card_number || "";
    const rarity = ALLOWED_RARITIES.includes(parsed.rarity || "")
      ? parsed.rarity
      : "Common";
    const priceIls = Math.max(0, Number(parsed.price_ils) || 0);
    const officialImage = await findOfficialImage(name, cardNumber);

    return NextResponse.json({
      name,
      set_name: parsed.set_name || "",
      card_number: cardNumber,
      rarity,
      price_ils: Math.round(priceIls),
      image_url: officialImage,
    });
  } catch {
    return NextResponse.json(
      { error: "לא הצלחתי לזהות את הקלף. נסה תמונה ברורה יותר באור טוב." },
      { status: 500 }
    );
  }
}
