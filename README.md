# Nastlix 🎞️

A personal film site built for the **Full Stack Development – Final Project 2026** done by Anastasia Baaklini


**API used:** [OMDb API](https://www.omdbapi.com/) . search + lookup endpoints, requires a free registered API key.

## About the project

Nastlix has three pages beyond this README's scope of setup:

| Page | What it does |
|---|---|
| `index.html` | Home / marquee hero, links to the other two sections |
| `gallery.html` | Live trending movies from the OMDb API, with search, a rating filter, and pagination ("Load more") |
| `collection.html` | 18 hand-curated films I've actually watched, rendered in a **custom 3-column responsive Flexbox gallery** |
| `about.html` | About me and the tech stack |

## My custom requirement: responsive 3-column Flexbox gallery

Implemented on `collection.html`. The container `.ticket-grid` is a flex
container (`display: flex; flex-wrap: wrap;`), and each `.ticket-card` uses
`flex: 1 1 calc(33.333% - gap)` so exactly three cards fit per row on desktop.
Media queries in `css/style.css` change only the `flex-basis` at each
breakpoint — 3 columns (desktop) → 2 columns (tablet, ≤992px) → 1 column
(mobile, ≤480px). No CSS Grid and no Bootstrap grid classes are used for this
specific component, per the assignment's requirement to use Flexbox.


---

## AI-use appendix


**Tools used:**
- *Claude* used for: Helped with how to start  on the projects, which steps to follow and how to proceed. Also helped with README layout
- *Chatgpt* used for: helped to get api key. ( tried multiple sites none were working)

**2 actual prompts you used:**
1. is there another website to be able to take api for movies?
2. i have this project and my topic is Create a responsive 3-column layout using Flexbox for a gallery. help me understand more about what to do and how to do it.



**At least 2 things the AI got wrong, and how you found & fixed them:**
1. The first draft used `flex: 1 1 33%` without accounting for the
   gap, so 3 cards didn't fit per row on smaller desktop widths — I noticed
   it visually at ~1024px and changed it to `calc(33.333% - gap)`.
2. The OMDb fetch call didn't check `res.ok`, so an invalid API key
   failed silently. I tested with a bad key on purpose, saw nothing render,
   and added the `if (!res.ok) throw new Error(...)` check plus the status
   message.
