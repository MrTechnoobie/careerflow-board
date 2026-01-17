import { initializeApp } from "firebase/app";
import { getFirestore, connectFirestoreEmulator } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "demo-key",
  authDomain: "demo-project.firebaseapp.com",
  projectId: "careerflow-kanban",
};

const app = initializeApp(firebaseConfig);
const db = getFirestore(app);

if (import.meta.env.DEV) {
  try {
    connectFirestoreEmulator(db, 'localhost', 8082);
    console.log('Connected to Firestore emulator');
  } catch (error) {
    console.log('Firestore emulator already connected');
  }
}

export { db };
