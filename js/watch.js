import { db } from "./firebase.js";
import {
  doc,
  getDoc
} from "https://www.gstatic.com/firebasejs/12.1.0/firebase-firestore.js";

const params = new URLSearchParams(window.location.search);
const movieId = params.get("id");

const watchStatus = document.getElementById("watchStatus");
const watchContent = document.getElementById("watchContent");
const videoPlayer = document.getElementById("videoPlayer");
const movieTitle = document.getElementById("movieTitle");
const movieMeta = document.getElementById("movieMeta");
const movieDescription = document.getElementById("movieDescription");
const resumeMessage = document.getElementById("resumeMessage");

let saveTimer = null;

function storageKey() {
  return `myflix-progress-${movieId}`;
}

function saveProgress() {
  if (!movieId || !Number.isFinite(videoPlayer.currentTime)) return;

  localStorage.setItem(
    storageKey(),
    JSON.stringify({
      currentTime: videoPlayer.currentTime,
      duration: Number.isFinite(videoPlayer.duration) ? videoPlayer.duration : 0,
      updatedAt: Date.now()
    })
  );
}

function loadSavedProgress() {
  try {
    const saved = JSON.parse(localStorage.getItem(storageKey()));

    if (!saved || !saved.currentTime || saved.currentTime < 5) return;

    const resumeAt = Math.max(0, saved.currentTime - 2);
    videoPlayer.currentTime = resumeAt;

    const minutes = Math.floor(resumeAt / 60);
    const seconds = Math.floor(resumeAt % 60).toString().padStart(2, "0");
    resumeMessage.textContent = `Resumed from ${minutes}:${seconds}`;
  } catch {
    // Ignore invalid saved progress.
  }
}

async function loadMovie() {
  if (!movieId) {
    watchStatus.textContent = "No movie was selected.";
    return;
  }

  try {
    const snapshot = await getDoc(doc(db, "movies", movieId));

    if (!snapshot.exists()) {
      watchStatus.textContent = "This movie could not be found.";
      return;
    }

    const movie = snapshot.data();

    document.title = `${movie.title} - MyFlix`;
    movieTitle.textContent = movie.title;
    movieDescription.textContent = movie.description || "";
    movieMeta.textContent = [
      movie.releaseYear,
      movie.genre,
      movie.runtime
    ].filter(Boolean).join(" • ");

    videoPlayer.src = movie.videoUrl;

    videoPlayer.addEventListener("loadedmetadata", loadSavedProgress, { once: true });

    videoPlayer.addEventListener("play", () => {
      clearInterval(saveTimer);
      saveTimer = setInterval(saveProgress, 3000);
    });

    videoPlayer.addEventListener("pause", saveProgress);
    videoPlayer.addEventListener("ended", () => {
      localStorage.removeItem(storageKey());
      clearInterval(saveTimer);
    });

    window.addEventListener("beforeunload", saveProgress);
    document.addEventListener("visibilitychange", () => {
      if (document.hidden) saveProgress();
    });

    watchStatus.classList.add("hidden");
    watchContent.classList.remove("hidden");
  } catch (error) {
    console.error(error);
    watchStatus.textContent =
      "Could not load this movie. Check your Firestore rules and connection.";
  }
}

loadMovie();
