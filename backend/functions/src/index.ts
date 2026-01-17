import { setGlobalOptions } from "firebase-functions";
import { onRequest } from "firebase-functions/v2/https";
import { config } from "./config/env";
import app from "./app";

// Log startup information
const startTime = Date.now();
console.log(`[${new Date().toISOString()}] Initializing Firebase Functions...`);
console.log(`[${new Date().toISOString()}] Environment: ${config.nodeEnv}`);
console.log(`[${new Date().toISOString()}] Max Instances: ${config.maxInstances}`);

setGlobalOptions({ maxInstances: config.maxInstances });

export const api = onRequest(app);

const initTime = Date.now() - startTime;
console.log(`[${new Date().toISOString()}] Functions initialized in ${initTime}ms`);
