import { initializeApp } from "firebase/app";
import { getStorage } from "firebase/storage";

// Your Firebase configuration (replace with your own config)
const firebaseConfig = {
    apiKey: "***REMOVED_GOOGLE_API_KEY***",
    authDomain: "patreon-copy.firebaseapp.com",
    projectId: "patreon-copy",
    storageBucket: "patreon-copy.firebasestorage.app",
    messagingSenderId: "933965632952",
    appId: "1:933965632952:web:ed59a02565a61bf88e2b4d"
};

// Initialize Firebase App
const app = initializeApp(firebaseConfig);

// Export Firebase Storage instance
export const storage = getStorage(app);
