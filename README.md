# Welcome Compass

Mobile-first inclusive travel directory built as a portfolio project: search and filter places, read and add reviews.
All listings are fictional sample data.

**Stack:** React 18 (Vite) · Node.js + Express REST API · node:test API tests · Git

## API
| Method | Route | Purpose |
|---|---|---|
| GET | `/api/places?q=&category=&tag=` | Search and filter places |
| GET | `/api/places/:id` | One place |
| POST | `/api/places/:id/reviews` | Add a review (validated: author, rating 1-5, comment 5-500 chars) |

## Run
```
npm install
npm run build
npm start        # http://localhost:3000
npm test         # 4 API tests
```
For development, run `npm start` and `npx vite client` in two terminals (Vite proxies `/api`).

## Design notes
- Responsive from 360px up, light and dark themes, 44px touch targets, labelled form fields, live status region.
- Reviews are stored in memory; swapping in MongoDB is the next step.
