import { db } from "./firebase.js";
import {
  collection,
  getDocs,
  orderBy,
  query
} from "https://www.gstatic.com/firebasejs/12.1.0/firebase-firestore.js";

const movieGrid = document.getElementById("movieGrid");
const statusMessage = document.getElementById("statusMessage");
const searchInput = document.getElementById("searchInput");
const hero = document.getElementById("hero");
const heroTitle = document.getElementById("heroTitle");
const heroDescription = document.getElementById("heroDescription");
const heroPlay = document.getElementById("heroPlay");

let movies = [];

function progressFor(movieId) {
  try {
    const saved = JSON.parse(localStorage.getItem(`myflix-progress-${movieId}`));
    if (!saved || !saved.duration || saved.duration <= 0) return 0;
    return Math.max(0, Math.min(100, (saved.currentTime / saved.duration) * 100));
  } catch {
    return 0;
  }
}

function makeMovieCard(movie) {
  const card = document.createElement("a");
  card.className = "movie-card";
  card.href = `watch.html?id=${encodeURIComponent(movie.id)}`;

  const progress = progressFor(movie.id);
  const year = movie.releaseYear || "";
  const genre = movie.genre || "";
  const runtime = movie.runtime || "";

  card.innerHTML = `
    <div class="poster-wrap">
      <img src="${movie.thumbnailUrl}" alt="${movie.title}" loading="lazy" />
      <div class="card-play">▶</div>
      ${progress > 0 ? `
        <div class="card-progress">
          <span style="width:${progress}%"></span>
        </div>` : ""}
    </div>
    <div class="card-info">
      <h3>${movie.title}</h3>
      <p>${[year, genre, runtime].filter(Boolean).join(" • ")}</p>
    </div>
  `;

  return card;
}

function renderMovies(list) {
  movieGrid.innerHTML = "";

  if (!list.length) {
    statusMessage.textContent = movies.length
      ? "No movies match your search."
      : "No movies yet. Open the Upload tab to add your first movie.";
    statusMessage.classList.remove("hidden");
    return;
  }

  statusMessage.classList.add("hidden");
  list.forEach((movie) => movieGrid.appendChild(makeMovieCard(movie)));
}

function setupHero() {
  if (!movies.length) return;

  const featured = movies.find((movie) => movie.featured) || movies[0];
  hero.style.backgroundImage = `url("${featured.thumbnailUrl}")`;
  heroTitle.textContent = featured.title;
  heroDescription.textContent = featured.description || "Ready to watch.";
  heroPlay.href = `watch.html?id=${encodeURIComponent(featured.id)}`;
  hero.classList.remove("hidden");
}

async function loadMovies() {
  try {
    const movieQuery = query(collection(db, "movies"), orderBy("createdAt", "desc"));
    const snapshot = await getDocs(movieQuery);

    movies = snapshot.docs.map((doc) => ({
      id: doc.id,
      ...doc.data()
    }));

    setupHero();
    renderMovies(movies);
  } catch (error) {
    console.error(error);
    statusMessage.textContent =
      "Could not load movies. Check your Firestore rules and internet connection.";
  }
}

searchInput.addEventListener("input", () => {
  const term = searchInput.value.trim().toLowerCase();

  const filtered = movies.filter((movie) =>
    [
      movie.title,
      movie.description,
      movie.genre,
      movie.releaseYear,
      movie.runtime
    ]
      .filter(Boolean)
      .join(" ")
      .toLowerCase()
      .includes(term)
  );

  renderMovies(filtered);
});

loadMovies();
