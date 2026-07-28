// firebase-config.js
import { initializeApp } from "https://www.gstatic.com/firebasejs/10.9.0/firebase-app.js";
import { getFirestore } from "https://www.gstatic.com/firebasejs/10.9.0/firebase-firestore.js";

const firebaseConfig = {
  apiKey: "AIzaSyDyHzfATIcFANrP-AgtXLQFlOljlpiU9K8",
  authDomain: "sikandarportfolio.firebaseapp.com",
  projectId: "sikandarportfolio",
  storageBucket: "sikandarportfolio.firebasestorage.app",
  messagingSenderId: "180178105951",
  appId: "1:180178105951:web:02890ae1fcaec2eef38dea",
  measurementId: "G-589TE91422"
};

// Initialize Firebase
let db;
try {
  const app = initializeApp(firebaseConfig);
  db = getFirestore(app);
  console.log("Firebase initialized successfully.");
} catch (error) {
  console.warn("Firebase initialization failed.", error);
}

export { db };