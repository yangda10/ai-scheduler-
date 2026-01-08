import { initializeApp } from "firebase/app";
import { getAuth, GoogleAuthProvider, signInWithPopup, signOut } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
  apiKey: process.env.REACT_APP_FIREBASE_API_KEY,
  authDomain: "todo-scheduler-9ba5d.firebaseapp.com",
  projectId: "todo-scheduler-9ba5d",
  storageBucket: "todo-scheduler-9ba5d.appspot.com",
  messagingSenderId: "250413299984",
  appId: "1:250413299984:web:3cba2ae817b3c77c194d95",
  measurementId: "G-WFH162TQR2"
};

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app);

const provider = new GoogleAuthProvider();

export const loginWithGoogle = () => {
  return signInWithPopup(auth, provider);
};

export const logout = () => {
  return signOut(auth);
};

