"""
Movie Recommendation Models
- Collaborative Filtering (SVD-based)
- Content-Based (Cosine Similarity)
- Trending Algorithm
"""

import numpy as np
import pandas as pd
from sklearn.metrics.pairwise import cosine_similarity
from sklearn.decomposition import TruncatedSVD
from sklearn.preprocessing import MinMaxScaler
from datetime import datetime, timedelta
from collections import defaultdict
import warnings
warnings.filterwarnings("ignore")


class MovieDataLoader:
    """Loads and preprocesses MovieLens-style data (or generates synthetic data)."""

    def __init__(self):
        self.movies_df = None
        self.ratings_df = None
        self.genres_list = [
            "Action", "Adventure", "Animation", "Comedy", "Crime",
            "Drama", "Fantasy", "Horror", "Mystery", "Romance",
            "Sci-Fi", "Thriller", "Western"
        ]

    def generate_synthetic_data(self, n_movies=500, n_users=200, n_ratings=10000):
        """Generate synthetic MovieLens-style data for demo purposes."""
        np.random.seed(42)

        # Movies
        movie_titles = [
            "The Dark Knight", "Inception", "Interstellar", "The Matrix",
            "Pulp Fiction", "Forrest Gump", "The Godfather", "Fight Club",
            "Goodfellas", "The Shawshank Redemption", "Avengers: Endgame",
            "Black Panther", "Iron Man", "Thor: Ragnarok", "Spider-Man",
            "Parasite", "1917", "Joker", "Once Upon a Time in Hollywood",
            "Get Out", "Us", "Hereditary", "Midsommar", "A Quiet Place",
            "Blade Runner 2049", "Arrival", "Ex Machina", "Moon", "Annihilation",
            "The Martian", "Gravity", "First Man", "Hidden Figures", "Apollo 13",
            "La La Land", "Whiplash", "Birdman", "The Grand Budapest Hotel",
            "Moonlight", "Nomadland", "CODA", "Everything Everywhere",
            "Top Gun: Maverick", "Mission: Impossible", "John Wick", "Mad Max",
            "Fury Road", "Dunkirk", "Tenet", "Oppenheimer", "Barbie",
            "Avatar", "Avatar: Way of Water", "Titanic", "Jurassic Park",
            "Jurassic World", "Star Wars", "Empire Strikes Back", "Return of Jedi",
            "The Force Awakens", "Rogue One", "The Last Jedi", "Rise of Skywalker",
            "Lord of the Rings: Fellowship", "Two Towers", "Return of the King",
            "The Hobbit", "Harry Potter: Sorcerer's Stone", "Chamber of Secrets",
            "Prisoner of Azkaban", "Goblet of Fire", "Order of Phoenix",
            "Half-Blood Prince", "Deathly Hallows Pt1", "Deathly Hallows Pt2",
            "The Lion King", "Beauty and the Beast", "Aladdin", "Toy Story",
            "Toy Story 2", "Toy Story 3", "Toy Story 4", "Finding Nemo",
            "Finding Dory", "WALL-E", "Up", "Inside Out", "Soul", "Luca",
            "Turning Red", "Encanto", "Moana", "Coco", "Brave", "Frozen",
        ]

        # Extend to n_movies
        while len(movie_titles) < n_movies:
            movie_titles.append(f"Movie #{len(movie_titles) + 1}")
        movie_titles = movie_titles[:n_movies]

        genre_combos = [
            np.random.choice(self.genres_list, size=np.random.randint(1, 4), replace=False).tolist()
            for _ in range(n_movies)
        ]

        years = np.random.randint(1990, 2024, n_movies)
        popularity = np.random.exponential(50, n_movies)

        self.movies_df = pd.DataFrame({
            "movieId": range(1, n_movies + 1),
            "title": movie_titles,
            "genres": ["|".join(g) for g in genre_combos],
            "year": years,
            "popularity": popularity,
            "poster_color": [f"#{np.random.randint(0, 0xFFFFFF):06x}" for _ in range(n_movies)],
        })

        # Ratings
        user_ids = np.random.randint(1, n_users + 1, n_ratings)
        movie_ids = np.random.randint(1, n_movies + 1, n_ratings)
        ratings = np.clip(np.random.normal(3.5, 1.0, n_ratings), 0.5, 5.0).round(1)

        # Add recency to timestamps (more recent = trending)
        base_time = datetime(2020, 1, 1)
        timestamps = [
            (base_time + timedelta(days=int(np.random.exponential(365)))).timestamp()
            for _ in range(n_ratings)
        ]

        self.ratings_df = pd.DataFrame({
            "userId": user_ids,
            "movieId": movie_ids,
            "rating": ratings,
            "timestamp": timestamps,
        }).drop_duplicates(subset=["userId", "movieId"])

        return self.movies_df, self.ratings_df

    def load_movielens(self, movies_path: str, ratings_path: str):
        """Load actual MovieLens dataset files."""
        self.movies_df = pd.read_csv(movies_path)
        self.ratings_df = pd.read_csv(ratings_path)
        return self.movies_df, self.ratings_df


class CollaborativeFilteringModel:
    """SVD-based collaborative filtering for user-item recommendations."""

    def __init__(self, n_components=50):
        self.n_components = n_components
        self.svd = TruncatedSVD(n_components=n_components, random_state=42)
        self.user_factors = None
        self.item_factors = None
        self.user_index = {}
        self.movie_index = {}
        self.movie_ids = []
        self.is_fitted = False

    def fit(self, ratings_df: pd.DataFrame):
        """Train SVD on user-item matrix."""
        # Build user-item matrix
        pivot = ratings_df.pivot_table(
            index="userId", columns="movieId", values="rating", fill_value=0
        )

        self.user_index = {uid: i for i, uid in enumerate(pivot.index)}
        self.movie_index = {mid: i for i, mid in enumerate(pivot.columns)}
        self.movie_ids = list(pivot.columns)

        matrix = pivot.values.astype(np.float32)

        # Fit SVD
        self.user_factors = self.svd.fit_transform(matrix)
        self.item_factors = self.svd.components_.T

        self.is_fitted = True
        return self

    def recommend(self, user_id: int, n: int = 10, rated_movies: list = None) -> list:
        """Get top-N movie recommendations for a user."""
        if not self.is_fitted:
            raise ValueError("Model not fitted yet.")

        if user_id not in self.user_index:
            # Cold start: return popular movies (handled by API)
            return []

        u_idx = self.user_index[user_id]
        scores = self.user_factors[u_idx] @ self.item_factors.T

        # Exclude already rated movies
        if rated_movies:
            for mid in rated_movies:
                if mid in self.movie_index:
                    scores[self.movie_index[mid]] = -np.inf

        top_indices = np.argsort(scores)[::-1][:n]
        return [(self.movie_ids[i], float(scores[i])) for i in top_indices]


class ContentBasedModel:
    """Cosine similarity on genre/feature vectors for similar movie search."""

    def __init__(self):
        self.movie_vectors = None
        self.movie_ids = []
        self.genres_list = [
            "Action", "Adventure", "Animation", "Comedy", "Crime",
            "Drama", "Fantasy", "Horror", "Mystery", "Romance",
            "Sci-Fi", "Thriller", "Western"
        ]
        self.similarity_matrix = None
        self.is_fitted = False

    def _encode_genres(self, genres_str: str) -> np.ndarray:
        vec = np.zeros(len(self.genres_list))
        for g in genres_str.split("|"):
            if g in self.genres_list:
                vec[self.genres_list.index(g)] = 1
        return vec

    def fit(self, movies_df: pd.DataFrame):
        """Build feature vectors and similarity matrix."""
        self.movie_ids = movies_df["movieId"].tolist()

        genre_matrix = np.array([
            self._encode_genres(g) for g in movies_df["genres"]
        ])

        # Add normalized year feature
        scaler = MinMaxScaler()
        years = scaler.fit_transform(movies_df[["year"]].fillna(2000))

        self.movie_vectors = np.hstack([genre_matrix, years])
        self.similarity_matrix = cosine_similarity(self.movie_vectors)
        self.is_fitted = True
        return self

    def find_similar(self, movie_id: int, n: int = 10) -> list:
        """Find N most similar movies to a given movie."""
        if not self.is_fitted:
            raise ValueError("Model not fitted yet.")

        if movie_id not in self.movie_ids:
            return []

        idx = self.movie_ids.index(movie_id)
        scores = self.similarity_matrix[idx]
        top_indices = np.argsort(scores)[::-1][1:n + 1]  # exclude self
        return [(self.movie_ids[i], float(scores[i])) for i in top_indices]


class TrendingAlgorithm:
    """
    Trending score = weighted_avg_rating * log(rating_count) * recency_boost
    """

    def __init__(self, decay_days: int = 30):
        self.decay_days = decay_days
        self.trending_scores = {}

    def compute(self, ratings_df: pd.DataFrame, movies_df: pd.DataFrame) -> pd.DataFrame:
        """Compute trending scores for all movies."""
        now = datetime.now().timestamp()
        cutoff = (datetime.now() - timedelta(days=self.decay_days * 3)).timestamp()

        recent = ratings_df[ratings_df["timestamp"] >= cutoff].copy()
        recent["age_days"] = (now - recent["timestamp"]) / 86400
        recent["recency_weight"] = np.exp(-recent["age_days"] / self.decay_days)

        stats = recent.groupby("movieId").agg(
            weighted_rating=("rating", lambda x: np.average(x, weights=recent.loc[x.index, "recency_weight"])),
            count=("rating", "count"),
            recency_boost=("recency_weight", "sum"),
        ).reset_index()

        stats["trending_score"] = (
            stats["weighted_rating"] *
            np.log1p(stats["count"]) *
            np.log1p(stats["recency_boost"])
        )

        result = movies_df.merge(stats, on="movieId", how="left").fillna(0)
        result = result.sort_values("trending_score", ascending=False)
        self.trending_scores = dict(zip(result["movieId"], result["trending_score"]))
        return result


class RecommendationEngine:
    """Unified engine combining all models."""

    def __init__(self):
        self.loader = MovieDataLoader()
        self.cf_model = CollaborativeFilteringModel(n_components=30)
        self.cb_model = ContentBasedModel()
        self.trending = TrendingAlgorithm(decay_days=30)
        self.movies_df = None
        self.ratings_df = None
        self.trending_df = None
        self.user_ratings = defaultdict(dict)  # in-memory ratings store

    def initialize(self, use_synthetic: bool = True, movies_path=None, ratings_path=None):
        """Load data and train all models."""
        if use_synthetic:
            self.movies_df, self.ratings_df = self.loader.generate_synthetic_data()
        else:
            self.movies_df, self.ratings_df = self.loader.load_movielens(movies_path, ratings_path)

        print(f"Loaded {len(self.movies_df)} movies and {len(self.ratings_df)} ratings")

        # Train models
        self.cf_model.fit(self.ratings_df)
        self.cb_model.fit(self.movies_df)
        self.trending_df = self.trending.compute(self.ratings_df, self.movies_df)
        print("All models trained successfully!")
        return self

    def get_movie_info(self, movie_ids: list) -> list:
        """Fetch movie details by IDs."""
        rows = self.movies_df[self.movies_df["movieId"].isin(movie_ids)]
        return rows.to_dict(orient="records")

    def recommend_for_user(self, user_id: int, n: int = 12) -> list:
        """Personalized recommendations using collaborative filtering."""
        rated = list(self.user_ratings.get(user_id, {}).keys())
        cf_recs = self.cf_model.recommend(user_id, n=n, rated_movies=rated)

        if not cf_recs:
            # Cold start fallback: top trending
            return self.get_trending(n)

        movie_ids = [mid for mid, _ in cf_recs]
        movies = self.get_movie_info(movie_ids)
        scores = {mid: score for mid, score in cf_recs}
        for m in movies:
            m["score"] = round(scores.get(m["movieId"], 0), 3)
        return movies

    def find_similar(self, movie_id: int, n: int = 12) -> list:
        """Find similar movies using cosine similarity."""
        similar = self.cb_model.find_similar(movie_id, n=n)
        if not similar:
            return []
        movie_ids = [mid for mid, _ in similar]
        movies = self.get_movie_info(movie_ids)
        scores = {mid: score for mid, score in similar}
        for m in movies:
            m["similarity"] = round(scores.get(m["movieId"], 0), 3)
        return movies

    def get_trending(self, n: int = 12) -> list:
        """Get trending movies."""
        top = self.trending_df.head(n)
        return top.to_dict(orient="records")

    def rate_movie(self, user_id: int, movie_id: int, rating: float):
        """Record a new rating and update models incrementally."""
        self.user_ratings[user_id][movie_id] = rating
        # Add to ratings_df and retrain (simplified for demo)
        new_row = pd.DataFrame([{
            "userId": user_id,
            "movieId": movie_id,
            "rating": rating,
            "timestamp": datetime.now().timestamp()
        }])
        self.ratings_df = pd.concat([self.ratings_df, new_row], ignore_index=True)
        # Retrain CF model with new data
        self.cf_model.fit(self.ratings_df)
        self.trending_df = self.trending.compute(self.ratings_df, self.movies_df)
        return {"success": True, "message": f"Rated movie {movie_id} with {rating} stars"}

    def search_movies(self, query: str, n: int = 12) -> list:
        """Simple title search."""
        mask = self.movies_df["title"].str.contains(query, case=False, na=False)
        return self.movies_df[mask].head(n).to_dict(orient="records")
