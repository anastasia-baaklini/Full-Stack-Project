/**
 * gallery.js
 * -----------------------------------------------------------------
 * API INTEGRATION (project requirement)
 * Source: OMDb API — https://www.omdbapi.com/
 * Requires a free registered API key. Sign up, then paste your key
 * into OMDB_API_KEY below.
 *
 * Until a real key is added, the app automatically falls back to a
 * small local demo set (see FALLBACK_RESULTS) so the page never
 * shows a broken UI or throws a console error — this fallback path
 * IS the "handle the error state properly" requirement in action.
 * -----------------------------------------------------------------
 */

const OMDB_API_KEY = "a5ddaf80"; // <-- replace with your own free OMDb key
const OMDB_BASE_URL = "https://www.omdbapi.com/";

// OMDb's search endpoint doesn't support browsing "popular" movies directly
// (no popularity endpoint like TMDB has) — it's search-only. So the gallery
// searches across a rotating list of broad terms to build a "trending-ish"
// feed by default, and switches to the user's own query when they search.
const DEFAULT_SEED_TERMS = ["movie", "love", "war", "star", "life", "night", "dark", "king"];

/** Handles all communication with the OMDb API. */
class OMDbService {
  constructor(apiKey) {
    this.apiKey = apiKey;
  }

  hasRealKey() {
    return Boolean(this.apiKey) && this.apiKey !== "YOUR_OMDB_API_KEY";
  }

  /**
   * OMDb's search returns lightweight results (no rating, no overview),
   * so for each result we fetch full details by imdbID to get the plot
   * and rating the UI needs. This is a bit more chatty than TMDB but
   * OMDb doesn't offer a single "discover" call with all fields.
   */
  async fetchPopular(page = 1, query = null) {
    const term = query || DEFAULT_SEED_TERMS[(page - 1) % DEFAULT_SEED_TERMS.length];
    const searchUrl = `${OMDB_BASE_URL}?apikey=${this.apiKey}&s=${encodeURIComponent(term)}&type=movie&page=${page}`;
    const res = await fetch(searchUrl);
    if (!res.ok) throw new Error(`OMDb request failed (${res.status})`);
    const data = await res.json();

    if (data.Response === "False") {
      return { results: [], page, totalPages: page };
    }

    const detailed = await Promise.all(
      data.Search.map((item) => this.fetchDetails(item.imdbID))
    );

    const totalResults = Number(data.totalResults) || detailed.length;
    const totalPages = Math.max(1, Math.ceil(totalResults / 10));

    return {
      results: detailed.filter(Boolean),
      page,
      totalPages
    };
  }

  async fetchDetails(imdbID) {
    const url = `${OMDB_BASE_URL}?apikey=${this.apiKey}&i=${imdbID}&plot=short`;
    const res = await fetch(url);
    if (!res.ok) return null;
    const item = await res.json();
    if (item.Response === "False") return null;

    return {
      id: item.imdbID,
      title: item.Title,
      vote_average: parseFloat(item.imdbRating) || 0,
      overview: item.Plot && item.Plot !== "N/A" ? item.Plot : "No synopsis available.",
      poster_path: null,
      poster_url: item.Poster && item.Poster !== "N/A" ? item.Poster : null
    };
  }
}

/** Small local fallback so the gallery page still demonstrates
 *  its UI/UX even before a real API key is added. */
const FALLBACK_RESULTS = [
  { id: "demo-1", title: "Dune: Part Two", vote_average: 8.4, overview: "Paul Atreides unites with the Fremen to seek revenge.", poster_url: null },
  { id: "demo-2", title: "Poor Things", vote_average: 8.0, overview: "A young woman is brought back to life by an eccentric scientist.", poster_url: null },
  { id: "demo-3", title: "Past Lives", vote_average: 7.9, overview: "Childhood friends reunite decades after emigrating.", poster_url: null },
  { id: "demo-4", title: "Anatomy of a Fall", vote_average: 7.7, overview: "A woman is suspected in the death of her husband.", poster_url: null },
  { id: "demo-5", title: "The Zone of Interest", vote_average: 7.4, overview: "A family builds a life next to a concentration camp.", poster_url: null },
  { id: "demo-6", title: "Godzilla Minus One", vote_average: 8.2, overview: "Post-war Japan faces a new, terrifying threat.", poster_url: null }
];

/** Drives the gallery.html page: fetching, rendering, search, filter, pagination. */
class GalleryApp {
  constructor(service) {
    this.service = service;
    this.modal = new MovieModal();

    this.grid = document.querySelector(".gallery-grid");
    this.searchInput = document.getElementById("searchInput");
    this.ratingFilter = document.getElementById("ratingFilter");
    this.loadMoreBtn = document.getElementById("loadMoreBtn");
    this.statusEl = document.getElementById("status");
    this.demoNotice = document.getElementById("demoNotice");

    this.allMovies = [];
    this.currentPage = 1;
    this.totalPages = 1;
    this.activeQuery = null;
    this.searchDebounce = null;

    this.bindEvents();
    this.loadPage(1);
  }

  bindEvents() {
    this.searchInput.addEventListener("input", () => {
      clearTimeout(this.searchDebounce);
      this.searchDebounce = setTimeout(() => {
        const query = this.searchInput.value.trim();
        // A real OMDb text search re-queries the API (it only supports
        // server-side search); an empty box goes back to the default feed.
        this.activeQuery = query || null;
        this.loadPage(1);
      }, 400);
    });
    this.ratingFilter.addEventListener("change", () => this.applyFilters());
    this.loadMoreBtn.addEventListener("click", () => this.loadPage(this.currentPage + 1));
  }

  setStatus(message, type = "info") {
    this.statusEl.textContent = message || "";
    this.statusEl.dataset.type = type;
    this.statusEl.style.display = message ? "block" : "none";
  }

  async loadPage(page) {
    this.setStatus("Loading movies…", "loading");
    this.loadMoreBtn.disabled = true;

    try {
      if (!this.service.hasRealKey()) {
        // Graceful fallback path — no API key configured yet.
        this.demoNotice.style.display = "block";
        this.allMovies = page === 1 ? FALLBACK_RESULTS : this.allMovies;
        this.totalPages = 1;
      } else {
        this.demoNotice.style.display = "none";
        const { results, totalPages } = await this.service.fetchPopular(page, this.activeQuery);
        this.allMovies = page === 1 ? results : [...this.allMovies, ...results];
        this.totalPages = totalPages;
      }

      this.currentPage = page;
      this.setStatus("");
      this.applyFilters();
      this.loadMoreBtn.style.display = this.currentPage < this.totalPages ? "inline-block" : "none";
    } catch (err) {
      this.setStatus("Couldn't load movies right now. Please check your connection or API key and try again.", "error");
    } finally {
      this.loadMoreBtn.disabled = false;
    }
  }

  applyFilters() {
    const minRating = Number(this.ratingFilter.value);
    // Text filtering already happens server-side via activeQuery for real
    // API results; this just applies the rating filter on what came back.
    const filtered = this.allMovies.filter((movie) => {
      const matchesRating = minRating === 0 || movie.vote_average >= minRating;
      return matchesRating;
    });

    this.render(filtered);
  }

  render(movies) {
    this.grid.innerHTML = "";

    if (movies.length === 0) {
      this.grid.innerHTML = `
        <div class="empty-state">
          <span class="empty-state__ticket">🎞️</span>
          <p>No movies match that search. Try a different title or lower the rating filter.</p>
        </div>`;
      return;
    }

    movies.forEach((movie) => {
      const posterUrl = movie.poster_url || null;

      const card = document.createElement("article");
      card.className = "movie-card";
      card.innerHTML = `
        <div class="movie-card__poster ${posterUrl ? "" : "movie-card__poster--placeholder"}">
          ${posterUrl ? `<img src="${posterUrl}" alt="${movie.title} poster" loading="lazy">` : `<span>${movie.title.charAt(0)}</span>`}
          <span class="movie-card__rating">★ ${movie.vote_average.toFixed(1)}</span>
        </div>
        <h3 class="movie-card__title">${movie.title}</h3>
      `;

      card.addEventListener("click", () => {
        this.modal.open({
          posterUrl,
          title: movie.title,
          metaLine: `★ ${movie.vote_average.toFixed(1)} rating`,
          overview: movie.overview || "No synopsis available."
        });
      });

      this.grid.appendChild(card);
    });
  }
}

document.addEventListener("DOMContentLoaded", () => {
  const service = new OMDbService(OMDB_API_KEY);
  new GalleryApp(service);
});
