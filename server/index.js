import fs from "node:fs";
import express from "express";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { createApp } from "./app.js";
import { createMemoryStore, createMongoStore } from "./store.js";

// Minimal .env loader (works on any Node version; .env is git-ignored).
try {
  for (const line of fs.readFileSync(new URL("../.env", import.meta.url), "utf8").split(/\r?\n/)) {
    const m = line.match(/^\s*([A-Z_]+)\s*=\s*(.*?)\s*$/);
    if (m && m[2] && !(m[1] in process.env)) process.env[m[1]] = m[2].replace(/^["']|["']$/g, "");
  }
} catch { /* no .env file: fall back to memory store */ }

const uri = process.env.MONGODB_URI;
const store = uri ? await createMongoStore(uri) : createMemoryStore();
console.log(`Data store: ${store.kind}`);
const app = createApp(store);
const dist = path.join(path.dirname(fileURLToPath(import.meta.url)), "../client/dist");
app.use(express.static(dist));
app.get("*", (_req, res) => res.sendFile(path.join(dist, "index.html")));
const port = process.env.PORT || 3000;
app.listen(port, () => console.log(`Welcome Compass on http://localhost:${port}`));
