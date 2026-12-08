import React, { useState, useEffect } from "react";
import { useDebounce } from "./hooks/useDebounce";
import "./App.css";

const API_KEY = "dd6ffd15"; 
const BASE_URL = "https://www.omdbapi.com/";

export default function App() {
  const [query, setQuery] = useState("Marvel");
  const debouncedQuery = useDebounce(query, 500);

  const [movies, setMovies] = useState([]);
  const [page, setPage] = useState(1);
  const [totalResults, setTotalResults] = useState(0);
  const [selectedMovie, setSelectedMovie] = useState(null);
  const [favorites, setFavorites] = useState(() => {
    const saved = localStorage.getItem("movie_favorites");
    return saved ? JSON.parse(saved) : [];
  });
  const [viewFavorites, setViewFavorites] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    localStorage.setItem("movie_favorites", JSON.stringify(favorites));
  }, [favorites]);

  // Reset to page 1 when search query changes
  useEffect(() => {
    setPage(1);
  }, [debouncedQuery]);

  // Fetch paginated search results
  useEffect(() => {
    if (viewFavorites) return;
    if (!debouncedQuery.trim()) {
      setMovies([]);
      setTotalResults(0);
      return;
    }

    const fetchMovies = async () => {
      setLoading(true);
      setError("");
      try {
        const res = await fetch(
          `${BASE_URL}?apikey=${API_KEY}&s=${encodeURIComponent(debouncedQuery)}&page=${page}`
        );
        const data = await res.json();
        if (data.Response === "True") {
          setMovies(data.Search);
          setTotalResults(Number(data.totalResults));
        } else {
          setMovies([]);
          setTotalResults(0);
          setError(data.Error || "No movies found.");
        }
      } catch (err) {
        setError("Failed to fetch movies. Check network or API key.");
      } finally {
        setLoading(false);
      }
    };

    fetchMovies();
  }, [debouncedQuery, page, viewFavorites]);

  // Fetch full details + ratings for a movie
  const fetchMovieDetails = async (imdbID) => {
    setLoading(true);
    try {
      const res = await fetch(`${BASE_URL}?apikey=${API_KEY}&i=${imdbID}&plot=full`);
      const data = await res.json();
      if (data.Response === "True") {
        setSelectedMovie(data);
      }
    } catch {
      setError("Failed to load movie details.");
    } finally {
      setLoading(false);
    }
  };

  const toggleFavorite = (movie) => {
    setFavorites((prev) => {
      const exists = prev.some((m) => m.imdbID === movie.imdbID);
      if (exists) return prev.filter((m) => m.imdbID !== movie.imdbID);
      return [...prev, movie];
    });
  };

  const isFavorite = (imdbID) => favorites.some((m) => m.imdbID === imdbID);
  const totalPages = Math.ceil(totalResults / 10);
  const displayedMovies = viewFavorites ? favorites : movies;

  return (
    <div className="container">
      <header className="header">
        <h1>🎬 OMDb Movie Explorer</h1>
        <div className="controls">
          <input
            type="text"
            placeholder="Search movies (debounced)..."
            value={query}
            disabled={viewFavorites}
            onChange={(e) => setQuery(e.target.value)}
          />
          <button
            className={!viewFavorites ? "active" : ""}
            onClick={() => setViewFavorites(false)}
          >
            Search Results
          </button>
          <button
            className={viewFavorites ? "active" : ""}
            onClick={() => setViewFavorites(true)}
          >
            Favorites ({favorites.length})
          </button>
        </div>
      </header>

      {loading && <p className="status">Loading...</p>}
      {error && !viewFavorites && <p className="error">{error}</p>}

      {viewFavorites && favorites.length === 0 && (
        <p className="status">No favorite movies added yet.</p>
      )}

      <div className="grid">
        {displayedMovies.map((movie) => (
          <div key={movie.imdbID} className="card">
            <img
              src={
                movie.Poster !== "N/A"
                  ? movie.Poster
                  : "https://via.placeholder.com/300x445?text=No+Poster"
              }
              alt={movie.Title}
            />
            <div className="card-body">
              <h3>{movie.Title}</h3>
              <p>{movie.Year} • {movie.Type}</p>
              <div className="card-actions">
                <button onClick={() => fetchMovieDetails(movie.imdbID)}>Details</button>
                <button
                  className={isFavorite(movie.imdbID) ? "fav-btn saved" : "fav-btn"}
                  onClick={() => toggleFavorite(movie)}
                >
                  {isFavorite(movie.imdbID) ? "★ Saved" : "☆ Favorite"}
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {!viewFavorites && totalPages > 1 && (
        <div className="pagination">
          <button disabled={page === 1} onClick={() => setPage((p) => p - 1)}>
            Previous
          </button>
          <span>
            Page {page} of {totalPages}
          </span>
          <button disabled={page === totalPages} onClick={() => setPage((p) => p + 1)}>
            Next
          </button>
        </div>
      )}

      {selectedMovie && (
        <div className="modal-backdrop" onClick={() => setSelectedMovie(null)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <button className="close-btn" onClick={() => setSelectedMovie(null)}>
              ✕
            </button>
            <div className="modal-content">
              <img
                src={
                  selectedMovie.Poster !== "N/A"
                    ? selectedMovie.Poster
                    : "https://via.placeholder.com/300x445?text=No+Poster"
                }
                alt={selectedMovie.Title}
              />
              <div>
                <h2>{selectedMovie.Title} ({selectedMovie.Year})</h2>
                <p><strong>Genre:</strong> {selectedMovie.Genre}</p>
                <p><strong>Director:</strong> {selectedMovie.Director}</p>
                <p><strong>Actors:</strong> {selectedMovie.Actors}</p>
                <p><strong>Plot:</strong> {selectedMovie.Plot}</p>
                <h4>Ratings:</h4>
                <ul>
                  <li>IMDb: {selectedMovie.imdbRating} / 10</li>
                  {selectedMovie.Ratings?.map((r, idx) => (
                    <li key={idx}>{r.Source}: {r.Value}</li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}