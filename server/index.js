const express = require('express');
const fs = require('fs');
const path = require('path');
const cors = require('cors');

const app = express();
app.use(cors());
app.use(express.json());

const DATA_PATH = path.join(__dirname, 'data.json');

function loadData() {
  if (!fs.existsSync(DATA_PATH)) {
    return { companies: [] };
  }
  const raw = fs.readFileSync(DATA_PATH);
  return JSON.parse(raw);
}

function saveData(data) {
  fs.writeFileSync(DATA_PATH, JSON.stringify(data, null, 2));
}

function makeId() {
  return Date.now().toString(36) + Math.random().toString(36).slice(2,8);
}

// API: list companies with optional search and city filter
app.get('/api/companies', (req, res) => {
  const q = req.query.search || '';
  const city = req.query.city || '';
  const data = loadData();
  let companies = data.companies || [];
  if (q) {
    const qq = q.toLowerCase();
    companies = companies.filter(c => (c.name||'').toLowerCase().includes(qq) || (c.description||'').toLowerCase().includes(qq));
  }
  if (city) {
    const cc = city.toLowerCase();
    companies = companies.filter(c => (c.city||'').toLowerCase() === cc);
  }
  res.json(companies);
});

// Create company
app.post('/api/companies', (req, res) => {
  const { name, location, foundedOn, city, description, logo } = req.body;
  if (!name) return res.status(400).json({ error: 'name required' });
  const data = loadData();
  const company = {
    id: makeId(),
    name,
    location: location || '',
    foundedOn: foundedOn || '',
    city: city || '',
    description: description || '',
    logo: logo || '',
    reviews: []
  };
  data.companies.unshift(company);
  saveData(data);
  res.json(company);
});

// Get company details
app.get('/api/companies/:id', (req, res) => {
  const data = loadData();
  const company = data.companies.find(c => c.id === req.params.id);
  if (!company) return res.status(404).json({ error: 'not found' });
  // compute avg rating
  const ratings = (company.reviews || []).map(r => Number(r.rating)||0);
  const avg = ratings.length ? (ratings.reduce((a,b)=>a+b,0)/ratings.length) : 0;
  res.json({ ...company, averageRating: Number(avg.toFixed(2)), reviews: company.reviews || [] });
});

// Add review to company
app.post('/api/companies/:id/reviews', (req, res) => {
  const data = loadData();
  const company = data.companies.find(c => c.id === req.params.id);
  if (!company) return res.status(404).json({ error: 'company not found' });
  const { fullName, subject, text, rating } = req.body;
  if (!fullName || !text) return res.status(400).json({ error: 'fullName and text required' });
  const review = {
    id: makeId(),
    fullName,
    subject: subject || '',
    text,
    rating: Number(rating)||0,
    likes: 0,
    createdAt: new Date().toISOString()
  };
  company.reviews.unshift(review);
  saveData(data);
  res.json(review);
});

// Like a review
app.put('/api/companies/:companyId/reviews/:reviewId/like', (req, res) => {
  const data = loadData();
  const company = data.companies.find(c => c.id === req.params.companyId);
  if (!company) return res.status(404).json({ error: 'company not found' });
  const review = company.reviews.find(r => r.id === req.params.reviewId);
  if (!review) return res.status(404).json({ error: 'review not found' });
  review.likes = (review.likes || 0) + 1;
  saveData(data);
  res.json(review);
});

// Serve static frontend
app.use(express.static(path.join(__dirname, 'public')));

const PORT = process.env.PORT || 4000;
app.listen(PORT, () => {
  console.log(`Server listening on port ${PORT}`);
});
