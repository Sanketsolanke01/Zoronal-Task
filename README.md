# MERN Task (Minimal)

This workspace contains a minimal MERN-like implementation: an Express backend storing data in a JSON file and a React frontend (served statically).

Run:

```powershell
npm install
npm start
```

Open http://localhost:4000

Endpoints:
- GET /api/companies
- POST /api/companies
- GET /api/companies/:id
- POST /api/companies/:id/reviews
- PUT /api/companies/:companyId/reviews/:reviewId/like
