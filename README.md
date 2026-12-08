# Welcome Compass

[![CI](https://github.com/salshafi/welcome-compass/actions/workflows/ci.yml/badge.svg)](https://github.com/salshafi/welcome-compass/actions/workflows/ci.yml)

**Live demo:** https://welcome-compass.onrender.com *(free hosting, so the first load can take about 50 seconds)*

A mobile-first inclusive travel directory. Search and filter places, read and add reviews, and add new places. Built as a full-stack portfolio project. **All listings are fictional sample data.**

![Desktop view](docs/desktop.png)

<p>
  <img src="docs/phone.png" alt="Phone view in dark mode" width="260">
  <img src="docs/detail.png" alt="Place details with reviews" width="480">
</p>

## Stack
React 18 + Vite · Node.js + Express REST API · MongoDB (Atlas) with an in-memory fallback · node:test · GitHub Actions CI

## Features
- Search by city or name (debounced), filter by type and feature, sort by name, rating or reviews
- Filter options come from the database through `GET /api/filters`, so they always match the data
- Review form with server-side validation and clear error messages
- Add-a-place form with validation
- Responsive layout (360px and up), light and dark themes, keyboard accessible, reduced-motion friendly, loading skeletons and empty/error states

## API
| Method | Route | Purpose |
|---|---|---|
| GET | `/api/places?q=&category=&tag=` | Search and filter places |
| GET | `/api/places/:id` | One place |
| POST | `/api/places` | Create a place (validated) |
| POST | `/api/places/:id/reviews` | Add a review (author 1-40, rating 1-5, comment 5-500 chars) |
| GET | `/api/filters` | Categories and features currently in the data |

## Run locally
```
npm install
npm run build
npm start        # http://localhost:3000
npm test         # 6 API tests
```
For front-end development, run `npm start` and `npx vite client` in two terminals (Vite proxies `/api`).

### MongoDB (optional)
Copy `.env.example` to `.env` and set `MONGODB_URI` to your Atlas connection string. Use a database user limited to the `welcome_compass` database. On start the app inserts any missing sample places without touching existing data or reviews. Without `MONGODB_URI` it uses an in-memory store. Never commit `.env`.

## Design notes
- The data layer is a small store interface (memory or MongoDB), so the API code is identical for both and tests run without a database.
- Async route errors are forwarded to a central error handler that returns a safe JSON message.
- New place ids are allocated with a unique index and a retry on collision.

## Roadmap
Authentication, photo uploads, pagination, map view, and tests against a real MongoDB instance.
