import { initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';
import { getStorage } from 'firebase/storage';

const defaultConfig = {
  apiKey: "AIzaSyB6EdjA-mq_AI9SlGzpKuXZ1o6YsbfDiII",
  authDomain: "gen-lang-client-0627679072.firebaseapp.com",
  projectId: "gen-lang-client-0627679072",
  storageBucket: "gen-lang-client-0627679072.firebasestorage.app",
  messagingSenderId: "1007852499883",
  appId: "1:1007852499883:web:22b6de7b33a870836ed8ee",
  measurementId: "G-87W5QWKB7X"
};

const firebaseConfig = typeof __firebase_config !== 'undefined' && __firebase_config
  ? JSON.parse(__firebase_config)
  : defaultConfig;

const app = initializeApp(firebaseConfig);

export const auth = getAuth(app);
export const db = getFirestore(app);
export const storage = getStorage(app);
export const appId = typeof __app_id !== 'undefined' ? __app_id : 'couch-demo-app';
