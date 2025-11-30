
import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";
import { getAnalytics } from "firebase/analytics";

// Your web app's Firebase configuration
const firebaseConfig = {
  apiKey: "AIzaSyABpDDBxsAGbs-NNubd9yam4hcPBpyONYA",
  authDomain: "jarwis-ai-agent.firebaseapp.com",
  projectId: "jarwis-ai-agent",
  storageBucket: "jarwis-ai-agent.firebasestorage.app",
  messagingSenderId: "501640532308",
  appId: "1:501640532308:web:dc7d00951c3dc785fbf8c1",
  measurementId: "G-ZZYEHWNTHR"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app);
export const analytics = getAnalytics(app);
