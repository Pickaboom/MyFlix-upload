import { db, storage } from "./firebase.js";
import {
  addDoc,
  collection,
  serverTimestamp
} from "https://www.gstatic.com/firebasejs/12.1.0/firebase-firestore.js";
import {
  getDownloadURL,
  ref,
  uploadBytesResumable
} from "https://www.gstatic.com/firebasejs/12.1.0/firebase-storage.js";

const form = document.getElementById("uploadForm");
const uploadButton = document.getElementById("uploadButton");
const progressBar = document.getElementById("progressBar");
const uploadStatus = document.getElementById("uploadStatus");

function safeName(name) {
  return name
    .trim()
    .replace(/[^a-zA-Z0-9._-]+/g, "-")
    .replace(/-+/g, "-");
}

function uploadFile(storagePath, file, onProgress) {
  return new Promise((resolve, reject) => {
    const fileRef = ref(storage, storagePath);
    const task = uploadBytesResumable(fileRef, file);

    task.on(
      "state_changed",
      (snapshot) => {
        const percent = snapshot.totalBytes
          ? (snapshot.bytesTransferred / snapshot.totalBytes) * 100
          : 0;
        onProgress(percent);
      },
      reject,
      async () => {
        const url = await getDownloadURL(task.snapshot.ref);
        resolve(url);
      }
    );
  });
}

form.addEventListener("submit", async (event) => {
  event.preventDefault();

  const title = document.getElementById("title").value.trim();
  const description = document.getElementById("description").value.trim();
  const releaseYear = document.getElementById("year").value
    ? Number(document.getElementById("year").value)
    : null;
  const runtime = document.getElementById("runtime").value.trim();
  const genre = document.getElementById("genre").value.trim();
  const thumbnailFile = document.getElementById("thumbnailFile").files[0];
  const videoFile = document.getElementById("videoFile").files[0];

  if (!title || !thumbnailFile || !videoFile) {
    uploadStatus.textContent = "Please add a title, poster, and movie file.";
    return;
  }

  uploadButton.disabled = true;
  progressBar.style.width = "0%";

  try {
    const stamp = Date.now();
    const thumbnailPath = `thumbnails/${stamp}-${safeName(thumbnailFile.name)}`;
    const videoPath = `movies/${stamp}-${safeName(videoFile.name)}`;

    uploadStatus.textContent = "Uploading poster...";

    const thumbnailUrl = await uploadFile(
      thumbnailPath,
      thumbnailFile,
      (percent) => {
        progressBar.style.width = `${Math.round(percent * 0.1)}%`;
      }
    );

    uploadStatus.textContent = "Uploading movie... Keep this page open.";

    const videoUrl = await uploadFile(videoPath, videoFile, (percent) => {
      const total = 10 + percent * 0.9;
      progressBar.style.width = `${Math.round(total)}%`;
      uploadStatus.textContent = `Uploading movie... ${Math.round(percent)}%`;
    });

    uploadStatus.textContent = "Saving movie details...";

    await addDoc(collection(db, "movies"), {
      title,
      description,
      releaseYear,
      runtime,
      genre,
      thumbnailUrl,
      videoUrl,
      thumbnailPath,
      videoPath,
      featured: false,
      createdAt: serverTimestamp()
    });

    progressBar.style.width = "100%";
    uploadStatus.textContent = "Movie uploaded successfully. Returning home...";

    setTimeout(() => {
      window.location.href = "index.html";
    }, 1200);
  } catch (error) {
    console.error(error);
    uploadStatus.textContent = `Upload failed: ${error.message}`;
    uploadButton.disabled = false;
  }
});
