import { useEffect, useMemo, useState } from "react";

const ICONS = { Hotel: "🏨", Café: "☕", Restaurant: "🍽️", Bar: "🍸", Tour: "🧭", Museum: "🏛️", Hostel: "🛏️" };
const SORTS = { name: "Name A–Z", rating: "Top rated", reviews: "Most reviewed" };

async function api(path, options) {
  const res = await fetch(path, options);
  const body = await res.json().catch(() => ({}));
  if (!res.ok) throw Object.assign(new Error(body.error || "Request failed"), { details: body.details });
  return body;
}

export default function App() {
  const [places, setPlaces] = useState([]);
  const [filters, setFilters] = useState({ categories: [], tags: [], allowedCategories: [] });
  const [q, setQ] = useState("");
  const [category, setCategory] = useState("");
  const [tag, setTag] = useState("");
  const [sort, setSort] = useState("name");
  const [status, setStatus] = useState("loading");
  const [selected, setSelected] = useState(null);
  const [adding, setAdding] = useState(false);
  const [toast, setToast] = useState("");
  const [reload, setReload] = useState(0);

  useEffect(() => { api("/api/filters").then(setFilters).catch(() => {}); }, [reload]);

  useEffect(() => {
    const params = new URLSearchParams({ q, category, tag });
    const ctrl = new AbortController();
    setStatus("loading");
    const t = setTimeout(() => {
      api(`/api/places?${params}`, { signal: ctrl.signal })
        .then(d => { setPlaces(d); setStatus("ready"); })
        .catch(e => { if (e?.name !== "AbortError") setStatus("error"); });
    }, 200); // debounce typing
    return () => { clearTimeout(t); ctrl.abort(); };
  }, [q, category, tag, reload]);

  const sorted = useMemo(() => {
    const list = [...places];
    if (sort === "rating") list.sort((a, b) => (b.averageRating ?? 0) - (a.averageRating ?? 0) || b.reviewCount - a.reviewCount);
    else if (sort === "reviews") list.sort((a, b) => b.reviewCount - a.reviewCount);
    else list.sort((a, b) => a.name.localeCompare(b.name));
    return list;
  }, [places, sort]);

  function notify(msg) { setToast(msg); setTimeout(() => setToast(""), 3000); }
  function reviewed(p) { setPlaces(l => l.map(x => x.id === p.id ? p : x)); setSelected(p); notify("Review added. Thank you!"); }
  function created(p) { setAdding(false); setReload(n => n + 1); setSelected(p); notify(`${p.name} added.`); }
  function reset() { setQ(""); setCategory(""); setTag(""); }

  return (
    <>
      <header className="hero">
        <div className="wrap">
          <p className="eyebrow">Inclusive travel directory</p>
          <h1>Welcome Compass</h1>
          <p className="lede">Find places that welcome everyone, and share what you experienced. Sample data for demonstration.</p>
          <div className="search">
            <input type="search" aria-label="Search by city or name" value={q} onChange={e => setQ(e.target.value)} placeholder="Search a city or place, e.g. Lisbon" />
            <button className="primary" onClick={() => setAdding(true)}>+ Add a place</button>
          </div>
        </div>
      </header>

      <main className="wrap">
        <div className="chips" role="group" aria-label="Filter by type">
          <button className={`chip ${category === "" ? "on" : ""}`} aria-pressed={category === ""} onClick={() => setCategory("")}>All</button>
          {filters.categories.map(c => (
            <button key={c} className={`chip ${category === c ? "on" : ""}`} aria-pressed={category === c} onClick={() => setCategory(category === c ? "" : c)}>
              <span aria-hidden="true">{ICONS[c] ?? "📍"}</span> {c}
            </button>
          ))}
        </div>

        <div className="toolbar">
          <p aria-live="polite" className="count">
            {status === "loading" && "Loading…"}
            {status === "error" && "Could not load places. Check your connection."}
            {status === "ready" && `${sorted.length} place${sorted.length === 1 ? "" : "s"}`}
          </p>
          <label>Feature
            <select value={tag} onChange={e => setTag(e.target.value)}>
              <option value="">Any</option>
              {filters.tags.map(t => <option key={t}>{t}</option>)}
            </select>
          </label>
          <label>Sort
            <select value={sort} onChange={e => setSort(e.target.value)}>
              {Object.entries(SORTS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
            </select>
          </label>
        </div>

        {status === "loading" && places.length === 0 && (
          <ul className="grid" aria-hidden="true">{[1, 2, 3, 4, 5, 6].map(i => <li key={i} className="skeleton" />)}</ul>
        )}

        {status === "error" && <div className="empty"><p>Something went wrong loading places.</p><button className="ghost" onClick={() => setReload(n => n + 1)}>Try again</button></div>}

        {status === "ready" && sorted.length === 0 && (
          <div className="empty"><p>No places match these filters.</p><button className="ghost" onClick={reset}>Clear filters</button></div>
        )}

        <ul className="grid">
          {sorted.map(p => (
            <li key={p.id}>
              <button className="card" onClick={() => setSelected(p)}>
                <span className={`cover c-${p.category.toLowerCase().replace(/[^a-z]/g, "")}`} aria-hidden="true">{ICONS[p.category] ?? "📍"}</span>
                <span className="body">
                  <strong>{p.name}</strong>
                  <span className="meta">{p.city}, {p.country} · {p.category}</span>
                  <span className="rating">{p.averageRating ? `★ ${p.averageRating} · ${p.reviewCount} review${p.reviewCount === 1 ? "" : "s"}` : "No reviews yet"}</span>
                </span>
              </button>
            </li>
          ))}
        </ul>
      </main>

      <footer className="wrap foot">Welcome Compass · React, Express and MongoDB portfolio project · all listings are fictional</footer>

      {selected && <Detail place={selected} onClose={() => setSelected(null)} onUpdate={reviewed} />}
      {adding && <AddPlace categories={filters.allowedCategories} onClose={() => setAdding(false)} onCreated={created} />}
      {toast && <div className="toast" role="status">{toast}</div>}
    </>
  );
}

function Modal({ title, onClose, children }) {
  useEffect(() => {
    const onKey = e => e.key === "Escape" && onClose();
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => { document.removeEventListener("keydown", onKey); document.body.style.overflow = ""; };
  }, [onClose]);
  return (
    <div className="overlay" onMouseDown={e => e.target === e.currentTarget && onClose()}>
      <div className="sheet" role="dialog" aria-modal="true" aria-label={title}>
        <button className="close" onClick={onClose} aria-label="Close">✕</button>
        {children}
      </div>
    </div>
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
      const body = await api(`/api/places/${place.id}/reviews`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ ...form, rating: Number(form.rating) }) });
      onUpdate(body);
      setForm({ author: "", rating: 5, comment: "" });
    } catch (err) { setErrors(err.details || [err.message]); }
    setBusy(false);
  }

  return (
    <Modal title={place.name} onClose={onClose}>
      <p className="eyebrow">{ICONS[place.category]} {place.category}</p>
      <h2>{place.name}</h2>
      <p className="meta">{place.city}, {place.country}</p>
      <p>{place.description}</p>
      <ul className="tags">{place.tags.map(t => <li key={t}>{t}</li>)}</ul>
      <h3>Reviews {place.averageRating && <span className="rating">★ {place.averageRating} ({place.reviewCount})</span>}</h3>
      {place.reviews.length === 0 && <p className="meta">No reviews yet. Be the first.</p>}
      <ul className="reviews">
        {[...place.reviews].reverse().map((r, i) => (
          <li key={i}><strong>{r.author}</strong> <span className="rating">{"★".repeat(r.rating)}</span><br />{r.comment}</li>
        ))}
      </ul>
      <form onSubmit={submit}>
        <h3>Add a review</h3>
        <div className="row">
          <label>Your name<input value={form.author} maxLength={40} onChange={e => setForm({ ...form, author: e.target.value })} required /></label>
          <label>Rating
            <select value={form.rating} onChange={e => setForm({ ...form, rating: e.target.value })}>
              {[5, 4, 3, 2, 1].map(n => <option key={n}>{n}</option>)}
            </select>
          </label>
        </div>
        <label>Comment<textarea rows="3" value={form.comment} maxLength={500} onChange={e => setForm({ ...form, comment: e.target.value })} required /></label>
        {errors.length > 0 && <ul className="errors" role="alert">{errors.map(x => <li key={x}>{x}</li>)}</ul>}
        <button className="primary" type="submit" disabled={busy}>{busy ? "Sending…" : "Submit review"}</button>
      </form>
    </Modal>
  );
}

function AddPlace({ categories, onClose, onCreated }) {
  const [f, setF] = useState({ name: "", city: "", country: "", category: "", tags: "", description: "" });
  const [errors, setErrors] = useState([]);
  const [busy, setBusy] = useState(false);
  const set = k => e => setF({ ...f, [k]: e.target.value });

  async function submit(e) {
    e.preventDefault();
    setBusy(true); setErrors([]);
    const tags = f.tags.split(",").map(t => t.trim()).filter(Boolean);
    try { onCreated(await api("/api/places", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ ...f, tags }) })); }
    catch (err) { setErrors(err.details || [err.message]); }
    setBusy(false);
  }

  return (
    <Modal title="Add a place" onClose={onClose}>
      <h2>Add a place</h2>
      <form onSubmit={submit}>
        <label>Name<input value={f.name} onChange={set("name")} maxLength={60} required /></label>
        <div className="row">
          <label>City<input value={f.city} onChange={set("city")} maxLength={40} required /></label>
          <label>Country<input value={f.country} onChange={set("country")} maxLength={40} required /></label>
        </div>
        <label>Type
          <select value={f.category} onChange={set("category")} required>
            <option value="" disabled>Choose a type</option>
            {categories.map(c => <option key={c}>{c}</option>)}
          </select>
        </label>
        <label>Features <span className="meta">(comma separated, up to 6)</span><input value={f.tags} onChange={set("tags")} placeholder="Quiet hours, Accessible entrance" /></label>
        <label>Description<textarea rows="3" value={f.description} onChange={set("description")} maxLength={300} /></label>
        {errors.length > 0 && <ul className="errors" role="alert">{errors.map(x => <li key={x}>{x}</li>)}</ul>}
        <button className="primary" type="submit" disabled={busy}>{busy ? "Saving…" : "Add place"}</button>
      </form>
    </Modal>
  );
}
