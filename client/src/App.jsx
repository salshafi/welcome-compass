import { useEffect, useState } from "react";

const CATEGORIES = ["Hotel", "Café", "Tour", "Hostel"];
const TAGS = ["Gender-neutral washrooms", "Staff training", "Safe space sticker", "Accessible entrance", "Inclusive guides", "Multilingual"];

export default function App() {
  const [places, setPlaces] = useState([]);
  const [q, setQ] = useState("");
  const [category, setCategory] = useState("");
  const [tag, setTag] = useState("");
  const [status, setStatus] = useState("loading");
  const [selected, setSelected] = useState(null);

  useEffect(() => {
    const params = new URLSearchParams({ q, category, tag });
    const ctrl = new AbortController();
    setStatus("loading");
    fetch(`/api/places?${params}`, { signal: ctrl.signal })
      .then(r => r.ok ? r.json() : Promise.reject())
      .then(d => { setPlaces(d); setStatus("ready"); })
      .catch(e => { if (e?.name !== "AbortError") setStatus("error"); });
    return () => ctrl.abort();
  }, [q, category, tag]);

  function update(p) {
    setPlaces(list => list.map(x => x.id === p.id ? p : x));
    setSelected(p);
  }

  return (
    <>
      <header>
        <h1>Welcome Compass</h1>
        <p>Find places that welcome everyone. Sample data for demonstration.</p>
      </header>
      <main>
        <form className="filters" role="search" onSubmit={e => e.preventDefault()}>
          <label>Search city or name
            <input type="search" value={q} onChange={e => setQ(e.target.value)} placeholder="e.g. Ottawa" />
          </label>
          <label>Type
            <select value={category} onChange={e => setCategory(e.target.value)}>
              <option value="">All</option>
              {CATEGORIES.map(c => <option key={c}>{c}</option>)}
            </select>
          </label>
          <label>Feature
            <select value={tag} onChange={e => setTag(e.target.value)}>
              <option value="">Any</option>
              {TAGS.map(t => <option key={t}>{t}</option>)}
            </select>
          </label>
        </form>

        <p aria-live="polite" className="status">
          {status === "loading" && "Loading…"}
          {status === "error" && "Could not load places. Check your connection and try again."}
          {status === "ready" && `${places.length} place${places.length === 1 ? "" : "s"} found`}
        </p>

        <ul className="cards">
          {places.map(p => (
            <li key={p.id}>
              <button className="card" onClick={() => setSelected(p)} aria-label={`Open ${p.name}`}>
                <strong>{p.name}</strong>
                <span>{p.city}, {p.country} · {p.category}</span>
                <span className="rating">{p.averageRating ? `★ ${p.averageRating} (${p.reviewCount})` : "No reviews yet"}</span>
              </button>
            </li>
          ))}
        </ul>
      </main>
      {selected && <Detail place={selected} onClose={() => setSelected(null)} onUpdate={update} />}
    </>
  );
}

function Detail({ place, onClose, onUpdate }) {
  const [form, setForm] = useState({ author: "", rating: 5, comment: "" });
  const [errors, setErrors] = useState([]);
  const [busy, setBusy] = useState(false);

  async function submit(e) {
    e.preventDefault();
    setBusy(true); setErrors([]);
    try {
      const r = await fetch(`/api/places/${place.id}/reviews`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ ...form, rating: Number(form.rating) }) });
      const body = await r.json();
      if (!r.ok) setErrors(body.details || [body.error]);
      else { onUpdate(body); setForm({ author: "", rating: 5, comment: "" }); }
    } catch { setErrors(["Network error. Please try again."]); }
    setBusy(false);
  }

  return (
    <div className="sheet" role="dialog" aria-modal="true" aria-label={place.name}>
      <div className="sheet-body">
        <button className="close" onClick={onClose}>Close</button>
        <h2>{place.name}</h2>
        <p>{place.city}, {place.country} · {place.category}</p>
        <p>{place.description}</p>
        <ul className="tags">{place.tags.map(t => <li key={t}>{t}</li>)}</ul>
        <h3>Reviews</h3>
        {place.reviews.length === 0 && <p>No reviews yet. Be the first.</p>}
        <ul className="reviews">
          {place.reviews.map((r, i) => <li key={i}><strong>{r.author}</strong> ★ {r.rating}<br />{r.comment}</li>)}
        </ul>
        <form onSubmit={submit}>
          <h3>Add a review</h3>
          <label>Your name<input value={form.author} maxLength={40} onChange={e => setForm({ ...form, author: e.target.value })} required /></label>
          <label>Rating
            <select value={form.rating} onChange={e => setForm({ ...form, rating: e.target.value })}>
              {[5, 4, 3, 2, 1].map(n => <option key={n}>{n}</option>)}
            </select>
          </label>
          <label>Comment<textarea rows="3" value={form.comment} maxLength={500} onChange={e => setForm({ ...form, comment: e.target.value })} required /></label>
          {errors.length > 0 && <ul className="errors" role="alert">{errors.map(x => <li key={x}>{x}</li>)}</ul>}
          <button type="submit" disabled={busy}>{busy ? "Sending…" : "Submit review"}</button>
        </form>
      </div>
    </div>
  );
}
