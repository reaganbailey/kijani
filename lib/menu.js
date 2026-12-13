// Single source of truth for the menu. The API route re-prices orders from this
// list so the browser can never set its own prices.
export const MENU = [
  { id: "sourdough", name: "Country sourdough", note: "48-hour ferment", price: 450, emoji: "🍞", bakedAt: 360 },
  { id: "croissant", name: "Butter croissant", note: "Laminated by hand", price: 220, emoji: "🥐", bakedAt: 480 },
  { id: "bun", name: "Cinnamon bun", note: "Cardamom and brown sugar", price: 260, emoji: "🌀", bakedAt: 540 },
  { id: "mandazi", name: "Cardamom mandazi", note: "Bag of six", price: 180, emoji: "🍩", bakedAt: 630 },
  { id: "rye", name: "Seeded rye", note: "Sunflower, flax, sesame", price: 520, emoji: "🥖", bakedAt: 780 },
  { id: "tart", name: "Passion fruit tart", note: "Sells out by 6pm", price: 350, emoji: "🥧", bakedAt: 960 },
];

export const MAX_ITEMS = 24;
export const OPEN_MIN = 360; // 6:00 am
export const CLOSE_MIN = 1110; // 6:30 pm last pick-up

export const fmtKES = (n) => "KES " + n.toLocaleString("en-KE");

export function fmtTime(mins) {
  const h = Math.floor(mins / 60);
  const m = mins % 60;
  const suffix = h >= 12 ? "pm" : "am";
  const h12 = h % 12 === 0 ? 12 : h % 12;
  return `${h12}:${String(m).padStart(2, "0")} ${suffix}`;
}

// How fresh is this item at the chosen pick-up time?
export function freshness(item, pickup) {
  const age = pickup - item.bakedAt;
  if (age < 0) return { tone: "wait", text: `Out of the oven at ${fmtTime(item.bakedAt)}` };
  if (age <= 90) return { tone: "warm", text: "Still warm" };
  return { tone: "ok", text: "Baked earlier today" };
}
