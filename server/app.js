import express from "express";
import { seed } from "./data.js";

export function createApp(initial = seed) {
  const places = structuredClone(initial);
  const app = express();
  app.use(express.json({ limit: "10kb" }));

  // GET /api/places?q=&category=&tag=
  app.get("/api/places", (req, res) => {
    const { q = "", category = "", tag = "" } = req.query;
    const term = String(q).trim().toLowerCase();
    const out = places.filter(p =>
      (!term || `${p.name} ${p.city} ${p.country}`.toLowerCase().includes(term)) &&
      (!category || p.category === category) &&
      (!tag || p.tags.includes(tag)));
    res.json(out.map(withRating));
  });

  app.get("/api/places/:id", (req, res) => {
    const p = places.find(x => x.id === Number(req.params.id));
    if (!p) return res.status(404).json({ error: "Place not found" });
    res.json(withRating(p));
  });

  // POST /api/places/:id/reviews  { author, rating(1-5), comment }
  app.post("/api/places/:id/reviews", (req, res) => {
    const p = places.find(x => x.id === Number(req.params.id));
    if (!p) return res.status(404).json({ error: "Place not found" });
    const { author, rating, comment } = req.body ?? {};
    const errors = [];
    if (typeof author !== "string" || !author.trim() || author.length > 40) errors.push("author must be 1-40 characters");
    if (!Number.isInteger(rating) || rating < 1 || rating > 5) errors.push("rating must be an integer 1-5");
    if (typeof comment !== "string" || comment.trim().length < 5 || comment.length > 500) errors.push("comment must be 5-500 characters");
    if (errors.length) return res.status(400).json({ error: "Validation failed", details: errors });
    p.reviews.push({ author: author.trim(), rating, comment: comment.trim(), date: new Date().toISOString() });
    res.status(201).json(withRating(p));
  });

  app.use("/api", (_req, res) => res.status(404).json({ error: "Not found" }));
  return app;
}

function withRating(p) {
  const n = p.reviews.length;
  const avg = n ? Math.round((p.reviews.reduce((s, r) => s + r.rating, 0) / n) * 10) / 10 : null;
  return { ...p, reviewCount: n, averageRating: avg };
}
