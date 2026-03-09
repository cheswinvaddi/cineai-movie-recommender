"""
FastAPI Movie Recommendation API
Endpoints: /recommendations, /similar, /trending, /rate, /search
"""

from fastapi import FastAPI, HTTPException, Query
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field
from typing import Optional
import uvicorn

from models import RecommendationEngine

app = FastAPI(
    title="CineAI Recommendation API",
    description="Netflix-style movie recommendation system using collaborative filtering and cosine similarity",
    version="1.0.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

# Initialize engine on startup
engine = RecommendationEngine()


@app.on_event("startup")
async def startup():
    print("Initializing recommendation engine...")
    engine.initialize(use_synthetic=True)
    print("Engine ready!")


# ─── Pydantic Models ──────────────────────────────────────────────────────────

class RatingRequest(BaseModel):
    user_id: int = Field(..., ge=1, description="User ID")
    movie_id: int = Field(..., ge=1, description="Movie ID")
    rating: float = Field(..., ge=0.5, le=5.0, description="Rating from 0.5 to 5.0")


class RecommendationResponse(BaseModel):
    user_id: int
    recommendations: list
    algorithm: str = "collaborative_filtering"
    count: int


class SimilarResponse(BaseModel):
    movie_id: int
    similar_movies: list
    algorithm: str = "cosine_similarity"
    count: int


class TrendingResponse(BaseModel):
    trending: list
    algorithm: str = "weighted_trending_score"
    count: int


# ─── Endpoints ────────────────────────────────────────────────────────────────

@app.get("/", tags=["Health"])
def root():
    return {
        "status": "online",
        "service": "CineAI Recommendation API",
        "endpoints": ["/recommendations", "/similar", "/trending", "/rate", "/search", "/movies"]
    }


@app.get("/recommendations", response_model=RecommendationResponse, tags=["Recommendations"])
def get_recommendations(
    user_id: int = Query(..., ge=1, description="User ID for personalized recs"),
    n: int = Query(12, ge=1, le=50, description="Number of recommendations"),
):
    """
    Get personalized movie recommendations for a user.
    Uses SVD-based collaborative filtering. Falls back to trending for cold-start users.
    """
    try:
        recs = engine.recommend_for_user(user_id=user_id, n=n)
        return RecommendationResponse(
            user_id=user_id,
            recommendations=recs,
            count=len(recs)
        )
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@app.get("/similar", response_model=SimilarResponse, tags=["Discovery"])
def get_similar_movies(
    movie_id: int = Query(..., ge=1, description="Source movie ID"),
    n: int = Query(12, ge=1, le=50, description="Number of similar movies"),
):
    """
    Find movies similar to a given movie.
    Uses cosine similarity on genre/year feature vectors.
    """
    try:
        similar = engine.find_similar(movie_id=movie_id, n=n)
        if not similar:
            raise HTTPException(status_code=404, detail=f"Movie {movie_id} not found")
        return SimilarResponse(
            movie_id=movie_id,
            similar_movies=similar,
            count=len(similar)
        )
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@app.get("/trending", response_model=TrendingResponse, tags=["Discovery"])
def get_trending(
    n: int = Query(12, ge=1, le=50, description="Number of trending movies"),
):
    """
    Get currently trending movies.
    Score = weighted_avg_rating × log(count) × recency_boost (exponential decay over 30 days).
    """
    try:
        trending = engine.get_trending(n=n)
        return TrendingResponse(
            trending=trending,
            count=len(trending)
        )
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@app.post("/rate", tags=["Interactions"])
def rate_movie(request: RatingRequest):
    """
    Submit a movie rating. Updates the collaborative filtering model in real-time.
    """
    try:
        result = engine.rate_movie(
            user_id=request.user_id,
            movie_id=request.movie_id,
            rating=request.rating,
        )
        return result
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@app.get("/search", tags=["Discovery"])
def search_movies(
    q: str = Query(..., min_length=1, description="Search query"),
    n: int = Query(12, ge=1, le=50),
):
    """Search movies by title."""
    results = engine.search_movies(query=q, n=n)
    return {"query": q, "results": results, "count": len(results)}


@app.get("/movies", tags=["Movies"])
def list_movies(
    skip: int = Query(0, ge=0),
    limit: int = Query(20, ge=1, le=100),
):
    """List all movies with pagination."""
    movies = engine.movies_df.iloc[skip:skip + limit].to_dict(orient="records")
    return {"movies": movies, "total": len(engine.movies_df), "skip": skip, "limit": limit}


@app.get("/movies/{movie_id}", tags=["Movies"])
def get_movie(movie_id: int):
    """Get details for a specific movie."""
    info = engine.get_movie_info([movie_id])
    if not info:
        raise HTTPException(status_code=404, detail="Movie not found")
    return info[0]


@app.get("/stats", tags=["Health"])
def get_stats():
    """System stats."""
    return {
        "total_movies": len(engine.movies_df),
        "total_ratings": len(engine.ratings_df),
        "total_users": engine.ratings_df["userId"].nunique(),
        "cf_components": engine.cf_model.n_components,
        "cb_genres": len(engine.cb_model.genres_list),
    }


if __name__ == "__main__":
    uvicorn.run("main:app", host="0.0.0.0", port=8000, reload=True)
