import { NextResponse } from "next/server";
import { MENU, MAX_ITEMS, OPEN_MIN, CLOSE_MIN } from "../../../lib/menu";

export async function POST(request) {
  let body;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }

  const name = String(body.name || "").trim();
  const phone = String(body.phone || "").trim();
  const note = String(body.note || "").trim().slice(0, 300);
  const time = Number(body.time);
  const day = String(body.day || "");

  if (name.length < 2 || name.length > 60) return NextResponse.json({ error: "Please enter your name." }, { status: 400 });
  if (phone.replace(/\D/g, "").length < 9) return NextResponse.json({ error: "Please enter a valid phone number." }, { status: 400 });
  if (!/^\d{4}-\d{2}-\d{2}$/.test(day)) return NextResponse.json({ error: "Please pick a day." }, { status: 400 });
  if (!Number.isFinite(time) || time < OPEN_MIN || time > CLOSE_MIN) return NextResponse.json({ error: "Pick-up time is outside opening hours." }, { status: 400 });
  if (!Array.isArray(body.items) || body.items.length === 0) return NextResponse.json({ error: "Your box is empty." }, { status: 400 });

  // Re-price on the server from the menu; never trust prices sent by the browser.
  let count = 0;
  const items = [];
  for (const line of body.items) {
    const item = MENU.find((m) => m.id === line.id);
    const qty = Number(line.qty);
    if (!item || !Number.isInteger(qty) || qty < 1) return NextResponse.json({ error: "Invalid item in your box." }, { status: 400 });
    count += qty;
    items.push({ id: item.id, name: item.name, price: item.price, qty });
  }
  if (count > MAX_ITEMS) return NextResponse.json({ error: `A box holds ${MAX_ITEMS} items.` }, { status: 400 });

  const total = items.reduce((s, i) => s + i.price * i.qty, 0);
  const orderId = "KC-" + Math.random().toString(36).slice(2, 6).toUpperCase();

  // No database in this demo: the order shows up in the Vercel function logs.
  // To make it real, send an email (Resend) or save it (Vercel Postgres / Supabase) here.
  console.log("NEW ORDER", JSON.stringify({ orderId, name, phone, day, time, note, items, total }));

  return NextResponse.json({ orderId, total, items });
}
