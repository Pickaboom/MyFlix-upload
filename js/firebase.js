import { initializeApp } from "https://www.gstatic.com/firebasejs/12.1.0/firebase-app.js";
import { getFirestore } from "https://www.gstatic.com/firebasejs/12.1.0/firebase-firestore.js";
import { getStorage } from "https://www.gstatic.com/firebasejs/12.1.0/firebase-storage.js";

const firebaseConfig = {
  apiKey: "AIzaSyDbEJ8pcJ0WurCoiqRAsg5VqhQwEou3HMk",
  authDomain: "localflix-ecef7.firebaseapp.com",
  databaseURL: "https://localflix-ecef7-default-rtdb.firebaseio.com",
  projectId: "localflix-ecef7",
  storageBucket: "localflix-ecef7.firebasestorage.app",
  messagingSenderId: "261919816587",
  appId: "1:261919816587:web:d538eb7b292aee78264d8e",
  measurementId: "G-CXZVSQ610M"
};

const app = initializeApp(firebaseConfig);
export const db = getFirestore(app);
export const storage = getStorage(app);
