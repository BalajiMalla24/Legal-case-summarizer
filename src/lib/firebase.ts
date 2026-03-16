import { initializeApp, getApps, getApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";
import { getAuth } from "firebase/auth";

const firebaseConfig = {
  "projectId": "studio-2350047610-fc853",
  "appId": "1:1006333738001:web:ab3355265cad9a6662c5b0",
  "storageBucket": "studio-2350047610-fc853.firebasestorage.app",
  "apiKey": "AIzaSyADbgXDNR_3fUpKscvhISxXgIU67fPeH9o",
  "authDomain": "studio-2350047610-fc853.firebaseapp.com",
  "messagingSenderId": "1006333738001"
};

// Initialize Firebase
const app = !getApps().length ? initializeApp(firebaseConfig) : getApp();
const db = getFirestore(app);
const auth = getAuth(app);

export { db, auth };
