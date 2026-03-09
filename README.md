# 🎬 CineAI — Netflix-Style Movie Recommendation System

A full-stack AI-powered movie recommendation system with real movie posters,
collaborative filtering (SVD), cosine similarity, and a trending algorithm.

---

## 📁 Project Structure

```
CineAI/
├── backend/
│   ├── models.py          ← ML models: SVD, Cosine Similarity, Trending
│   ├── main.py            ← FastAPI app (all endpoints)
│   ├── requirements.txt   ← Python dependencies
│   └── Dockerfile
├── frontend/
│   ├── src/
│   │   ├── App.jsx        ← Full React dashboard (single file)
│   │   └── index.js       ← Entry point
│   ├── public/
│   │   └── index.html
│   ├── package.json
│   └── Dockerfile
├── docker-compose.yml     ← Run everything with one command
└── README.md
```

---

## 🚀 Quick Start

### Option A — Docker (recommended)
```bash
cd CineAI
docker-compose up --build
```
- Frontend → http://localhost:3000
- Backend API → http://localhost:8000
- API Docs → http://localhost:8000/docs

### Option B — Manual

**Backend**
```bash
cd backend
pip install -r requirements.txt
python main.py
# API at http://localhost:8000
```

**Frontend**
```bash
cd frontend
npm install
npm start
# App at http://localhost:3000
```

---

## 📡 API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/recommendations?user_id=42&n=12` | Personalized recs via SVD |
| GET | `/similar?movie_id=1&n=12` | Similar movies via cosine similarity |
| GET | `/trending?n=12` | Trending by recency-weighted score |
| POST | `/rate` | Submit a rating, updates model live |
| GET | `/search?q=inception` | Title search |
| GET | `/movies` | Paginated movie list |
| GET | `/movies/{id}` | Single movie details |
| GET | `/stats` | System stats |

---

## 🧠 ML Models

### Collaborative Filtering (SVD)
- Builds user×movie matrix from ratings
- TruncatedSVD with 30 latent factors
- Cold-start fallback → trending movies

### Content-Based (Cosine Similarity)
- 14-dim feature vector: 13 genre flags + normalized year
- Precomputed N×N similarity matrix
- O(1) lookup at query time

### Trending Algorithm
```
score = weighted_avg_rating × log(1 + count) × log(1 + Σ exp(-age_days/30))
```

---

## 🎨 Frontend Features

- 🎬 Real TMDB movie posters for 30 films
- 🤖 AI Pick hero banner with backdrop image
- 🔥 Trending grid with rank badges
- ✦ Discover — browse by 15 genres
- ◇ My List — all your rated films
- ⌕ Live search
- ★ Star ratings with instant recommendation updates
- Modal with similar films & full backdrop
