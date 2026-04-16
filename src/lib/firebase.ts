import { initializeApp } from "firebase/app";
import { getFirestore, collection, addDoc, serverTimestamp } from "firebase/firestore";

// These values are placeholders and should be replaced with actual Firebase config
const firebaseConfig = {
  apiKey: "REPLACE_WITH_YOUR_APIKEY",
  authDomain: "REPLACE_WITH_YOUR_AUTHDOMAIN",
  projectId: "REPLACE_WITH_YOUR_PROJECTID",
  storageBucket: "REPLACE_WITH_YOUR_STORAGEBUCKET",
  messagingSenderId: "REPLACE_WITH_YOUR_SENDERID",
  appId: "REPLACE_WITH_YOUR_APPID"
};

const app = initializeApp(firebaseConfig);
export const db = getFirestore(app);

export const submitLead = async (data: { name: string; email: string; phone: string }) => {
  return await addDoc(collection(db, "leads"), {
    ...data,
    timestamp: serverTimestamp(),
    source: "waitlist-landing"
  });
};
