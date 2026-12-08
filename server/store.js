import { MongoClient } from "mongodb";
import { seed } from "./data.js";

const escapeRegex = s => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
const unique = list => [...new Set(list)].sort((a, b) => a.localeCompare(b));

// In-memory store: used for tests and when no MONGODB_URI is set.
export function createMemoryStore(initial = seed) {
  const places = structuredClone(initial);
  return {
    kind: "memory",
    async list({ q = "", category = "", tag = "" }) {
      const term = q.trim().toLowerCase();
      return places.filter(p =>
        (!term || `${p.name} ${p.city} ${p.country}`.toLowerCase().includes(term)) &&
        (!category || p.category === category) &&
        (!tag || p.tags.includes(tag)));
    },
    async get(id) { return places.find(p => p.id === id) ?? null; },
    async addReview(id, review) {
      const p = places.find(x => x.id === id);
      if (!p) return null;
      p.reviews.push(review);
      return p;
    },
    async addPlace(data) {
      const place = { id: Math.max(0, ...places.map(p => p.id)) + 1, ...data, reviews: [] };
      places.push(place);
      return place;
    },
    async filters() {
      return { categories: unique(places.map(p => p.category)), tags: unique(places.flatMap(p => p.tags)) };
    },
    async close() {}
  };
}

// MongoDB store: inserts any missing seed places on start, then reads/writes real data.
export async function createMongoStore(uri, dbName = "welcome_compass") {
  const client = new MongoClient(uri, { serverSelectionTimeoutMS: 8000 });
  await client.connect();
  const col = client.db(dbName).collection("places");
  await col.createIndex({ id: 1 }, { unique: true });
  // $setOnInsert: add new sample places without overwriting existing data or reviews.
  await col.bulkWrite(seed.map(s => ({ updateOne: { filter: { id: s.id }, update: { $setOnInsert: structuredClone(s) }, upsert: true } })));
  const clean = d => d && (({ _id, ...rest }) => rest)(d);
  return {
    kind: "mongodb",
    async list({ q = "", category = "", tag = "" }) {
      const filter = {};
      const term = q.trim();
      if (term) {
        const rx = { $regex: escapeRegex(term), $options: "i" };
        filter.$or = [{ name: rx }, { city: rx }, { country: rx }];
      }
      if (category) filter.category = String(category);
      if (tag) filter.tags = String(tag);
      return (await col.find(filter).sort({ id: 1 }).toArray()).map(clean);
    },
    async get(id) { return clean(await col.findOne({ id })); },
    async addReview(id, review) {
      return clean(await col.findOneAndUpdate({ id }, { $push: { reviews: review } }, { returnDocument: "after" }));
    },
    async addPlace(data) {
      for (let attempt = 0; attempt < 3; attempt++) {
        const last = await col.find().sort({ id: -1 }).limit(1).next();
        const place = { id: (last?.id ?? 0) + 1, ...data, reviews: [] };
        try { await col.insertOne(place); return clean(place); }
        catch (e) { if (e.code !== 11000) throw e; } // duplicate id: another request won, retry
      }
      throw new Error("Could not allocate place id");
    },
    async filters() {
      return { categories: unique(await col.distinct("category")), tags: unique(await col.distinct("tags")) };
    },
    async close() { await client.close(); }
  };
}
