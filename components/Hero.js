"use client";
import { useEffect, useRef, useState } from "react";

const BATCHES = [
  { at: 360, time: "6:00 am", name: "Country sourdough", tag: "Crust still crackling" },
  { at: 480, time: "8:00 am", name: "Butter croissants", tag: "Three per person until 10" },
  { at: 630, time: "10:30 am", name: "Cardamom mandazi", tag: "Fried to order" },
  { at: 780, time: "1:00 pm", name: "Seeded rye and sandwich loaves", tag: "For lunch and the week ahead" },
  { at: 960, time: "4:00 pm", name: "Passion fruit tarts", tag: "Until they sell out" },
];

function nairobiMinutes() {
  const parts = new Intl.DateTimeFormat("en-GB", {
    hour: "numeric", minute: "numeric", hour12: false, timeZone: "Africa/Nairobi",
  }).formatToParts(new Date());
  const h = Number(parts.find((p) => p.type === "hour").value) % 24;
  const m = Number(parts.find((p) => p.type === "minute").value);
  return h * 60 + m;
}

export default function Hero() {
  const ref = useRef(null);
  const [now, setNow] = useState(null);

  useEffect(() => {
    setNow(nairobiMinutes());
    const t = setInterval(() => setNow(nairobiMinutes()), 60000);
    return () => clearInterval(t);
  }, []);

  // Spotlight follows the pointer; written as CSS variables so React does not re-render.
  const onMove = (e) => {
    const r = ref.current.getBoundingClientRect();
    ref.current.style.setProperty("--mx", `${e.clientX - r.left}px`);
    ref.current.style.setProperty("--my", `${e.clientY - r.top}px`);
  };

  let active = -1;
  if (now !== null) BATCHES.forEach((b, i) => { if (b.at <= now) active = i; });
  if (now !== null && active === -1) active = 0;

  const words = "Bread that was dough at 4am.".split(" ");

  return (
    <div className="hero" ref={ref} onPointerMove={onMove}>
      <div className="spot" aria-hidden="true" />
      <div className="wrap hero-grid">
        <div>
          <h1 aria-label="Bread that was dough at 4am.">
            {words.map((w, i) => (
              <span key={i} className="word" style={{ "--i": i }} aria-hidden="true">{w}&nbsp;</span>
            ))}
          </h1>
          <p className="lede">
            Sourdough, mandazi, croissants and tarts from two deck ovens in Kilimani, Nairobi. Build a box
            now and collect it warm.
          </p>
          <a className="btn" href="#order">Build your morning box</a>
        </div>

        <aside className="oven" aria-labelledby="oven-title">
          <h2 id="oven-title">Out of the oven today</h2>
          <p className="sub">{now === null ? "Nairobi time" : "Highlighted: the batch to catch right now"}</p>
          <ul>
            {BATCHES.map((b, i) => (
              <li key={b.time} className={i === active ? "now" : ""}>
                <time>{b.time}</time>
                <span>{b.name}<span className="tag">{b.tag}</span></span>
              </li>
            ))}
          </ul>
        </aside>
      </div>
    </div>
  );
}
