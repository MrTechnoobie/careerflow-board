import admin from "firebase-admin";
import { config } from "./env";

const initStart = Date.now();

if (!admin.apps.length) {
  console.log(`[${new Date().toISOString()}] Initializing Firebase Admin SDK...`);
  admin.initializeApp();
  console.log(`[${new Date().toISOString()}] Firebase Admin SDK initialized`);
}

const db = admin.firestore();

// Configure for emulator in development
// Check for emulator in multiple ways: env var, config, or if running locally
const isEmulator = process.env.FUNCTIONS_EMULATOR === "true" || 
                   process.env.FIREBASE_EMULATOR_HUB !== undefined ||
                   config.isDevelopment ||
                   process.env.GCLOUD_PROJECT?.includes('demo') ||
                   !process.env.GCLOUD_PROJECT;

if (isEmulator) {
  console.log(`[${new Date().toISOString()}] Configuring Firestore emulator: ${config.firestoreEmulatorHost}`);
  db.settings({
    host: config.firestoreEmulatorHost,
    ssl: false,
  });
  
  // Set emulator environment variables for Firebase Admin SDK
  process.env.FIRESTORE_EMULATOR_HOST = config.firestoreEmulatorHost;
  console.log(`[${new Date().toISOString()}] Firestore emulator configured`);
} else {
  console.log(`[${new Date().toISOString()}] Using production Firestore`);
}

const initTime = Date.now() - initStart;
console.log(`[${new Date().toISOString()}] Firebase config initialized in ${initTime}ms`);

export { db };
