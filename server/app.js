import express from "express";
import { createMemoryStore } from "./store.js";
import { ALLOWED_CATEGORIES } from "./data.js";

export function createApp(store = createMemoryStore()) {
  const app = express();
  app.use(express.json({ limit: "10kb" }));

  // GET /api/places?q=&category=&tag=
  app.get("/api/places", wrap(async (req, res) => {
    const { q = "", category = "", tag = "" } = req.query;
    const out = await store.list({ q: String(q), category: String(category), tag: String(tag) });
    res.json(out.map(withRating));
  }));

  app.get("/api/filters", wrap(async (_req, res) => {
    res.json({ ...(await store.filters()), allowedCategories: ALLOWED_CATEGORIES });
  }));

  // POST /api/places  { name, city, country, category, tags[], description }
  app.post("/api/places", wrap(async (req, res) => {
    const { name, city, country, category, tags = [], description = "" } = req.body ?? {};
    const errors = [];
    const text = (v, min, max) => typeof v === "string" && v.trim().length >= min && v.trim().length <= max;
    if (!text(name, 2, 60)) errors.push("name must be 2-60 characters");
    if (!text(city, 2, 40)) errors.push("city must be 2-40 characters");
    if (!text(country, 2, 40)) errors.push("country must be 2-40 characters");
    if (!ALLOWED_CATEGORIES.includes(category)) errors.push(`category must be one of: ${ALLOWED_CATEGORIES.join(", ")}`);
    if (!Array.isArray(tags) || tags.length > 6 || tags.some(t => !text(t, 2, 30))) errors.push("tags must be up to 6 items of 2-30 characters");
    if (typeof description !== "string" || description.length > 300) errors.push("description must be at most 300 characters");
    if (errors.length) return res.status(400).json({ error: "Validation failed", details: errors });
    const place = await store.addPlace({ name: name.trim(), city: city.trim(), country: country.trim(), category, tags: [...new Set(tags.map(t => t.trim()))], description: description.trim() });
    res.status(201).json(withRating(place));
  }));

  app.get("/api/places/:id", wrap(async (req, res) => {
    const p = await store.get(Number(req.params.id));
    if (!p) return res.status(404).json({ error: "Place not found" });
    res.json(withRating(p));
  }));

  // POST /api/places/:id/reviews  { author, rating(1-5), comment }
  app.post("/api/places/:id/reviews", wrap(async (req, res) => {
    const id = Number(req.params.id);
    if (!(await store.get(id))) return res.status(404).json({ error: "Place not found" });
    const { author, rating, comment } = req.body ?? {};
    const errors = [];
    if (typeof author !== "string" || !author.trim() || author.length > 40) errors.push("author must be 1-40 characters");
    if (!Number.isInteger(rating) || rating < 1 || rating > 5) errors.push("rating must be an integer 1-5");
    if (typeof comment !== "string" || comment.trim().length < 5 || comment.length > 500) errors.push("comment must be 5-500 characters");
    if (errors.length) return res.status(400).json({ error: "Validation failed", details: errors });
    const p = await store.addReview(id, { author: author.trim(), rating, comment: comment.trim(), date: new Date().toISOString() });
    res.status(201).json(withRating(p));
  }));

  app.use("/api", (_req, res) => res.status(404).json({ error: "Not found" }));
  // eslint-disable-next-line no-unused-vars
  app.use((err, _req, res, _next) => {
    console.error(err);
    res.status(500).json({ error: "Server error. Please try again." });
  });
  return app;
}

function withRating(p) {
  const n = p.reviews.length;
  const avg = n ? Math.round((p.reviews.reduce((s, r) => s + r.rating, 0) / n) * 10) / 10 : null;
  return { ...p, reviewCount: n, averageRating: avg };
}

// Forward async errors to the error handler (Express 4 does not do this itself).
const wrap = fn => (req, res, next) => fn(req, res).catch(next);
