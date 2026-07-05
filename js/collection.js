/**
 * collection.js
 * -----------------------------------------------------------------
 * INDIVIDUAL UNIQUE UI REQUIREMENT (Anastasia Baaklini):
 * "Create a responsive 3-column layout using Flexbox for a gallery."
 *
 * Implementation lives in css/style.css under `.ticket-grid`:
 *   - `display: flex; flex-wrap: wrap;` on the container
 *   - each `.ticket-card` is `flex: 1 1 calc(33.333% - <gap>)`
 *     -> exactly 3 columns on desktop
 *   - media queries collapse it to 2 columns (tablet) and
 *     1 column (mobile) by changing the flex-basis only —
 *     no grid, no Bootstrap columns, pure Flexbox as required.
 * This file renders CURATED_MOVIES (see data.js) into that grid
 * and adds a genre filter on top of it for extra interactivity.
 * -----------------------------------------------------------------
 */
class CollectionApp {
  constructor(movies) {
    this.movies = movies;
    this.modal = new MovieModal();

    this.grid = document.querySelector(".ticket-grid");
    this.filterBar = document.querySelector(".genre-filter");
    this.activeGenre = "All";

    this.renderFilters();
    this.render(this.movies);
  }

  renderFilters() {
    const genres = ["All", ...new Set(this.movies.map((m) => m.genre))];

    genres.forEach((genre) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "genre-filter__btn" + (genre === "All" ? " is-active" : "");
      btn.textContent = genre;
      btn.addEventListener("click", () => this.setActiveGenre(genre, btn));
      this.filterBar.appendChild(btn);
    });
  }

  setActiveGenre(genre, btnEl) {
    this.activeGenre = genre;
    this.filterBar
      .querySelectorAll(".genre-filter__btn")
      .forEach((b) => b.classList.remove("is-active"));
    btnEl.classList.add("is-active");

    const filtered =
      genre === "All" ? this.movies : this.movies.filter((m) => m.genre === genre);
    this.render(filtered);
  }

  render(movies) {
    this.grid.innerHTML = "";

    if (movies.length === 0) {
      this.grid.innerHTML = `
        <div class="empty-state">
          <span class="empty-state__ticket">🎬</span>
          <p>No films in this genre yet.</p>
        </div>`;
      return;
    }

    movies.forEach((movie) => {
      const card = document.createElement("article");
      card.className = `ticket-card ticket-card--${movie.tone}`;
      card.innerHTML = `
        <div class="ticket-card__stub">
          <span class="ticket-card__initial">${movie.title.charAt(0)}</span>
        </div>
        <div class="ticket-card__body">
          <h3>${movie.title}</h3>
          <p class="ticket-card__meta">${movie.year} · ${movie.director}</p>
          <span class="ticket-card__genre">${movie.genre}</span>
        </div>
      `;

      card.addEventListener("click", () => {
        this.modal.open({
          posterUrl: null,
          title: movie.title,
          metaLine: `${movie.year} · Dir. ${movie.director} · ★ ${movie.rating} · ${movie.runtime} min`,
          overview: movie.note
        });
      });

      this.grid.appendChild(card);
    });
  }
}

document.addEventListener("DOMContentLoaded", () => {
  new CollectionApp(CURATED_MOVIES);
});
