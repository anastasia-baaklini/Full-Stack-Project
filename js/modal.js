/**
 * modal.js
 * -----------------------------------------------------------------
 * A single reusable modal, shared across gallery.html and
 * collection.html, so both pages get consistent "detail view"
 * behaviour without duplicating markup/logic.
 * -----------------------------------------------------------------
 */
class MovieModal {
  constructor() {
    this.modal = document.getElementById("movieModal");
    this.img = document.getElementById("modalImg");
    this.title = document.getElementById("modalTitle");
    this.meta = document.getElementById("modalMeta");
    this.overview = document.getElementById("modalOverview");
    this.closeBtn = document.getElementById("closeBtn");

    this.closeBtn.addEventListener("click", () => this.close());
    this.modal.addEventListener("click", (e) => {
      if (e.target === this.modal) this.close();
    });
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") this.close();
    });
  }

  /**
   * @param {Object} data - normalized shape:
   *   { posterUrl, posterFallbackText, title, metaLine, overview, rating }
   */
  open(data) {
    if (data.posterUrl) {
      this.img.style.display = "block";
      this.img.src = data.posterUrl;
      this.img.alt = data.title;
    } else {
      this.img.style.display = "none";
    }

    this.title.textContent = data.title;
    this.meta.textContent = data.metaLine;
    this.overview.textContent = data.overview || "";

    this.modal.classList.add("is-open");
    this.modal.setAttribute("aria-hidden", "false");
    document.body.style.overflow = "hidden";
  }

  close() {
    this.modal.classList.remove("is-open");
    this.modal.setAttribute("aria-hidden", "true");
    document.body.style.overflow = "";
  }
}
