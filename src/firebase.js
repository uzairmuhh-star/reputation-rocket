// Import the functions you need from the SDKs you need
import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";       // Add this line
import { getFirestore } from "firebase/firestore"; // Add this line

// Your web app's Firebase configuration
// For Firebase JS SDK v7.20.0 and later, measurementId is optional
const firebaseConfig = {
  apiKey: "AIzaSyCWrvxAGqkgZjnn6u_HkziAGdnnBZhyODw",
  authDomain: "reputation-rocket-a4cfb.firebaseapp.com",
  projectId: "reputation-rocket-a4cfb",
  storageBucket: "reputation-rocket-a4cfb.firebasestorage.app",
  messagingSenderId: "300835925390",
  appId: "1:300835925390:web:b94dc384962b8dfd8908df",
  measurementId: "G-YN0LLVJW00"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

// Export the tools so we can use them in other files
export const auth = getAuth(app);
export const db = getFirestore(app);