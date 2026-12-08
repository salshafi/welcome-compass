import { MongoClient } from "mongodb";
import { seed } from "./data.js";

const escapeRegex = s => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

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
    async close() {}
  };
}

// MongoDB store: seeds the collection on first run, then reads/writes real data.
export async function createMongoStore(uri, dbName = "welcome_compass") {
  const client = new MongoClient(uri, { serverSelectionTimeoutMS: 8000 });
  await client.connect();
  const col = client.db(dbName).collection("places");
  await col.createIndex({ id: 1 }, { unique: true });
  if ((await col.countDocuments()) === 0) await col.insertMany(structuredClone(seed));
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
      const r = await col.findOneAndUpdate({ id }, { $push: { reviews: review } }, { returnDocument: "after" });
      return clean(r);
    },
    async close() { await client.close(); }
  };
}
