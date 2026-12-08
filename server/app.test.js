import test from "node:test";
import assert from "node:assert/strict";
import { createApp } from "./app.js";
import { createMemoryStore } from "./store.js";

async function start() {
  const server = createApp(createMemoryStore()).listen(0);
  await new Promise(r => server.once("listening", r));
  return { server, base: `http://localhost:${server.address().port}` };
}

test("lists all places and filters by search, category and tag", async () => {
  const { server, base } = await start();
  try {
    assert.equal((await (await fetch(`${base}/api/places`)).json()).length, 18);
    assert.equal((await (await fetch(`${base}/api/places?q=ottawa`)).json()).length, 2);
    assert.equal((await (await fetch(`${base}/api/places?category=Hotel`)).json()).length, 4);
    assert.equal((await (await fetch(`${base}/api/places?tag=Multilingual`)).json()).length, 6);
  } finally { server.close(); }
});

test("returns 404 for unknown place", async () => {
  const { server, base } = await start();
  try { assert.equal((await fetch(`${base}/api/places/999`)).status, 404); } finally { server.close(); }
});

test("accepts a valid review and updates the average rating", async () => {
  const { server, base } = await start();
  try {
    const post = (rating) => fetch(`${base}/api/places/1/reviews`, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ author: "Sam", rating, comment: "Friendly staff." }) });
    assert.equal((await post(5)).status, 201);
    const res = await post(4);
    const body = await res.json();
    assert.equal(body.reviewCount, 2);
    assert.equal(body.averageRating, 4.5);
  } finally { server.close(); }
});

test("rejects invalid reviews with details", async () => {
  const { server, base } = await start();
  try {
    const res = await fetch(`${base}/api/places/1/reviews`, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ author: "", rating: 9, comment: "no" }) });
    assert.equal(res.status, 400);
    assert.equal((await res.json()).details.length, 3);
  } finally { server.close(); }
});

test("filters endpoint lists real categories and tags", async () => {
  const { server, base } = await start();
  try {
    const f = await (await fetch(`${base}/api/filters`)).json();
    assert.ok(f.categories.includes("Café") && f.categories.includes("Museum"));
    assert.ok(f.tags.includes("Multilingual"));
    assert.ok(f.allowedCategories.includes("Bar"));
  } finally { server.close(); }
});

test("creates a place and rejects an invalid one", async () => {
  const { server, base } = await start();
  const post = body => fetch(`${base}/api/places`, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(body) });
  try {
    const ok = await post({ name: "Test Café", city: "Ottawa", country: "Canada", category: "Café", tags: ["Quiet hours"], description: "Test." });
    assert.equal(ok.status, 201);
    const created = await ok.json();
    assert.equal(created.id, 19);
    assert.equal((await (await fetch(`${base}/api/places/19`)).json()).name, "Test Café");
    const bad = await post({ name: "x", city: "", country: "Canada", category: "Spaceship", tags: "no" });
    assert.equal(bad.status, 400);
    assert.ok((await bad.json()).details.length >= 4);
  } finally { server.close(); }
});
