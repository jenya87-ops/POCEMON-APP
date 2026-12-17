export const RARITY_LABELS: Record<string, string> = {
  Common: "נפוץ",
  Uncommon: "לא נפוץ",
  Rare: "נדיר",
  "Holo Rare": "נדיר הולוגרפי",
  "Ultra Rare": "נדיר במיוחד",
  "Secret Rare": "נדיר סודי",
};

export const CONDITION_LABELS: Record<string, string> = {
  Mint: "מושלם (חדש)",
  "Near Mint": "כמו חדש",
  "Lightly Played": "משומש קלות",
  Played: "משומש",
};

export function rarityLabel(value: string) {
  return RARITY_LABELS[value] || value;
}

export function conditionLabel(value: string) {
  return CONDITION_LABELS[value] || value;
}
