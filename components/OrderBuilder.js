"use client";
import { useEffect, useMemo, useState } from "react";
import { MENU, MAX_ITEMS, OPEN_MIN, CLOSE_MIN, fmtKES, fmtTime, freshness } from "../lib/menu";

const STEPS = ["Fill the box", "Pick a time", "Your details"];

function Confetti() {
  // Generated once per mount; pure CSS animation, disabled for reduced-motion users.
  const bits = useMemo(
    () =>
      Array.from({ length: 48 }, (_, i) => ({
        left: Math.random() * 100,
        delay: Math.random() * 0.4,
        dur: 1.6 + Math.random() * 1.4,
        rot: Math.random() * 360,
        color: ["#f0b73a", "#ffffff", "#c9a7f5", "#8a4b24"][i % 4],
        w: 6 + Math.random() * 6,
      })),
    []
  );
  return (
    <div className="confetti" aria-hidden="true">
      {bits.map((b, i) => (
        <i key={i} style={{ left: `${b.left}%`, background: b.color, width: b.w, height: b.w * 1.6, animationDelay: `${b.delay}s`, animationDuration: `${b.dur}s`, "--rot": `${b.rot}deg` }} />
      ))}
    </div>
  );
}

export default function OrderBuilder() {
  const [step, setStep] = useState(0);
  const [qty, setQty] = useState({});
  const [days, setDays] = useState([]);
  const [dayIdx, setDayIdx] = useState(0);
  const [time, setTime] = useState(480);
  const [form, setForm] = useState({ name: "", phone: "", note: "" });
  const [errors, setErrors] = useState({});
  const [status, setStatus] = useState("idle"); // idle | sending | done | error
  const [result, setResult] = useState(null);
  const [message, setMessage] = useState("");

  useEffect(() => {
    const out = [];
    for (let i = 1; i <= 3; i++) {
      const d = new Date();
      d.setDate(d.getDate() + i);
      out.push({
        iso: d.toISOString().slice(0, 10),
        label: i === 1 ? "Tomorrow" : d.toLocaleDateString("en-GB", { weekday: "long" }),
        sub: d.toLocaleDateString("en-GB", { day: "numeric", month: "short" }),
      });
    }
    setDays(out);
  }, []);

  const lines = MENU.filter((m) => (qty[m.id] || 0) > 0).map((m) => ({ ...m, n: qty[m.id] }));
  const count = lines.reduce((s, l) => s + l.n, 0);
  const total = lines.reduce((s, l) => s + l.n * l.price, 0);
  const tiles = lines.flatMap((l) => Array(l.n).fill(l.emoji));
  const slots = Math.max(12, Math.ceil(tiles.length / 6) * 6);

  const change = (id, delta) => {
    setMessage("");
    setQty((q) => {
      const cur = q[id] || 0;
      const next = Math.max(0, cur + delta);
      const others = Object.entries(q).reduce((s, [k, v]) => (k === id ? s : s + v), 0);
      if (others + next > MAX_ITEMS) {
        setMessage(`A box holds ${MAX_ITEMS} items. For bigger orders, call us.`);
        return q;
      }
      return { ...q, [id]: next };
    });
  };

  const go = (target) => {
    if (target > 0 && count === 0) {
      setMessage("Add at least one item to your box first.");
      return;
    }
    setMessage("");
    setStep(target);
  };

  const validate = () => {
    const e = {};
    if (form.name.trim().length < 2) e.name = "Enter your name so we can label the bag.";
    if (form.phone.replace(/\D/g, "").length < 9) e.phone = "Enter a phone number we can reach, like 0712 345 678.";
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const submit = async (ev) => {
    ev.preventDefault();
    if (!validate()) return;
    setStatus("sending");
    setMessage("");
    try {
      const res = await fetch("/api/order", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          items: lines.map((l) => ({ id: l.id, qty: l.n })),
          day: days[dayIdx]?.iso,
          time,
          ...form,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Something went wrong.");
      setResult(data);
      setStatus("done");
    } catch (err) {
      setStatus("error");
      setMessage(err.message);
    }
  };

  const reset = () => {
    setQty({}); setStep(0); setResult(null); setStatus("idle"); setMessage("");
    setForm({ name: "", phone: "", note: "" }); setErrors({});
  };

  if (status === "done" && result) {
    return (
      <section id="order" className="order">
        <div className="wrap">
          <Confetti />
          <div className="ticket" role="status">
            <p className="ticket-id">{result.orderId}</p>
            <h2>Your box is on the list, {form.name.trim().split(" ")[0]}.</h2>
            <p>
              Collect on <strong>{days[dayIdx]?.label}, {days[dayIdx]?.sub}</strong> from{" "}
              <strong>{fmtTime(time)}</strong>. Pay at the counter.
            </p>
            <ul className="ticket-lines">
              {result.items.map((i) => (
                <li key={i.id}><span>{i.qty} &times; {i.name}</span><span>{fmtKES(i.qty * i.price)}</span></li>
              ))}
              <li className="sum"><span>Total</span><span>{fmtKES(result.total)}</span></li>
            </ul>
            <button className="btn" onClick={reset}>Start another box</button>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section id="order" className="order">
      <div className="wrap">
        <h2>Build your morning box</h2>
        <p className="intro">Order by 6pm and collect it fresh the next day. Pay at the counter.</p>

        <ol className="steps" aria-label="Progress">
          {STEPS.map((s, i) => (
            <li key={s} className={i === step ? "on" : i < step ? "past" : ""}>
              <button type="button" onClick={() => (i <= step ? go(i) : null)} aria-current={i === step ? "step" : undefined}>
                <span className="dot">{i < step ? "✓" : i + 1}</span>{s}
              </button>
            </li>
          ))}
        </ol>

        <div className="builder">
          <div className="panel">
            {step === 0 && (
              <ul className="menu">
                {MENU.map((m) => (
                  <li key={m.id} className={(qty[m.id] || 0) > 0 ? "picked" : ""}>
                    <span className="emoji" aria-hidden="true">{m.emoji}</span>
                    <span className="info">
                      <strong>{m.name}</strong>
                      <small>{m.note} &middot; {fmtKES(m.price)}</small>
                    </span>
                    <span className="stepper">
                      <button type="button" onClick={() => change(m.id, -1)} disabled={!qty[m.id]} aria-label={`Remove one ${m.name}`}>&minus;</button>
                      <output aria-live="polite">{qty[m.id] || 0}</output>
                      <button type="button" onClick={() => change(m.id, 1)} aria-label={`Add one ${m.name}`}>+</button>
                    </span>
                  </li>
                ))}
              </ul>
            )}

            {step === 1 && (
              <div className="time">
                <fieldset>
                  <legend>Which day?</legend>
                  <div className="chips">
                    {days.map((d, i) => (
                      <label key={d.iso} className={i === dayIdx ? "chip on" : "chip"}>
                        <input type="radio" name="day" checked={i === dayIdx} onChange={() => setDayIdx(i)} />
                        <strong>{d.label}</strong><small>{d.sub}</small>
                      </label>
                    ))}
                  </div>
                </fieldset>

                <label className="slider">
                  <span>Pick-up time: <strong>{fmtTime(time)}</strong></span>
                  <input type="range" min={OPEN_MIN} max={CLOSE_MIN} step={30} value={time} onChange={(e) => setTime(Number(e.target.value))} />
                  <span className="range-ends"><small>{fmtTime(OPEN_MIN)}</small><small>{fmtTime(CLOSE_MIN)}</small></span>
                </label>

                <ul className="fresh">
                  {lines.map((l) => {
                    const f = freshness(l, time);
                    return (
                      <li key={l.id} className={f.tone}>
                        <span aria-hidden="true">{l.emoji}</span> {l.name}
                        <em>{f.text}</em>
                      </li>
                    );
                  })}
                </ul>
              </div>
            )}

            {step === 2 && (
              <form className="details" onSubmit={submit} noValidate>
                <label>
                  Your name
                  <input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} autoComplete="name" aria-invalid={!!errors.name} aria-describedby={errors.name ? "e-name" : undefined} />
                  {errors.name && <span className="err" id="e-name">{errors.name}</span>}
                </label>
                <label>
                  Phone
                  <input type="tel" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} autoComplete="tel" aria-invalid={!!errors.phone} aria-describedby={errors.phone ? "e-phone" : undefined} />
                  {errors.phone && <span className="err" id="e-phone">{errors.phone}</span>}
                </label>
                <label>
                  Anything we should know? (optional)
                  <textarea rows={3} maxLength={300} value={form.note} onChange={(e) => setForm({ ...form, note: e.target.value })} placeholder="Slice the sourdough, write Happy Birthday on the tart" />
                </label>
                <button className="btn" type="submit" disabled={status === "sending"}>
                  {status === "sending" ? "Sending your order..." : `Place order, ${fmtKES(total)}`}
                </button>
              </form>
            )}

            {message && <p className="msg" role="alert">{message}</p>}

            <div className="nav">
              {step > 0 ? <button type="button" className="link" onClick={() => go(step - 1)}>Back</button> : <span />}
              {step < 2 && <button type="button" className="btn" onClick={() => go(step + 1)}>{step === 0 ? "Choose a time" : "Add your details"}</button>}
            </div>
          </div>

          <aside className="box" aria-label="Your box">
            <div className="box-top">
              <h3>Your box</h3>
              <span className="count" aria-live="polite">{count} {count === 1 ? "item" : "items"}</span>
            </div>
            <div className="grid" style={{ "--slots": slots }}>
              {Array.from({ length: slots }, (_, i) =>
                tiles[i] ? <span key={`${i}-${tiles[i]}`} className="tile full">{tiles[i]}</span> : <span key={`e${i}`} className="tile" />
              )}
            </div>
            <div className="fill" aria-hidden="true"><i style={{ width: `${(count / MAX_ITEMS) * 100}%` }} /></div>
            <p className="total"><span>Total</span><strong>{fmtKES(total)}</strong></p>
            {count === 0 && <p className="hint">Add something from the list and watch the box fill up.</p>}
          </aside>
        </div>
      </div>
    </section>
  );
}
