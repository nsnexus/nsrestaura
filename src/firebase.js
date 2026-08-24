// Import the functions you need from the SDKs you need
import { initializeApp } from "firebase/app";
import { getAnalytics } from "firebase/analytics";
import { getFirestore } from "firebase/firestore";

// Your web app's Firebase configuration
const firebaseConfig = {
  apiKey: "AIzaSyA6fcnRqho8FtXl0sWzez2Vr_U_bp6oNSI",
  authDomain: "nsrestaura.firebaseapp.com",
  projectId: "nsrestaura",
  storageBucket: "nsrestaura.firebasestorage.app",
  messagingSenderId: "489931506643",
  appId: "1:489931506643:web:cd9b2538edcb6720aee526",
  measurementId: "G-4G58CV4CNG"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const analytics = getAnalytics(app);
const db = getFirestore(app);

export { app, analytics, db };
