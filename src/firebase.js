import { initializeApp } from "firebase/app";
import { getAuth, GoogleAuthProvider } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyAAsKlX-aJwXvmyt38O_SqLT7PNXWfw0cI",
  authDomain: "daily-planner-9109a.firebaseapp.com",
  projectId: "daily-planner-9109a",
  storageBucket: "daily-planner-9109a.firebasestorage.app",
  messagingSenderId: "786864113867",
  appId: "1:786864113867:web:e506fab43cc1ee40bd334e"
};

const app = initializeApp(firebaseConfig);

export const auth = getAuth(app);
export const db = getFirestore(app);
export const googleProvider = new GoogleAuthProvider();

export default app;