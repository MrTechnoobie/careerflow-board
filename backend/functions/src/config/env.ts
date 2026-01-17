import * as dotenv from "dotenv";

// Load .env file only in development (local emulator)
// In production, Firebase Functions uses environment variables set via:
// firebase functions:config:set app.allowed_origins="https://your-domain.com"
// Or via Firebase Console > Functions > Configuration
if (process.env.NODE_ENV !== "production" || process.env.FUNCTIONS_EMULATOR === "true") {
  dotenv.config();
}

const validateEnv = () => {
  const maxInstances = parseInt(process.env.MAX_INSTANCES || "10", 10);
  
  if (isNaN(maxInstances) || maxInstances < 1) {
    console.warn("Invalid MAX_INSTANCES, using default: 10");
    return 10;
  }
  
  return maxInstances;
};

// In Firebase Functions, environment variables can be set via:
// 1. Direct environment variables (Functions v2 - preferred): ALLOWED_ORIGINS
// 2. Legacy config (Functions v1): firebase functions:config:set app.allowed_origins
// 3. Runtime config API
// For production, we check multiple sources
const getAllowedOrigins = (): string => {
  // Check direct environment variable (Functions v2 - preferred)
  // Set via: firebase functions:secrets:set ALLOWED_ORIGINS
  // Or via Firebase Console > Functions > Configuration
  if (process.env.ALLOWED_ORIGINS) {
    return process.env.ALLOWED_ORIGINS;
  }
  
  // Check legacy Firebase Functions config format (Functions v1)
  // When using firebase functions:config:set app.allowed_origins="..."
  // In Functions v1, this is accessed via functions.config().app.allowed_origins
  // But in v2, it might be in process.env with underscores
  // Try common variations
  const legacyVariations = [
    (process.env as any).app_allowed_origins,
    (process.env as any).app_allowed_origins?.replace(/_/g, '.'),
  ].filter(Boolean);
  
  if (legacyVariations.length > 0) {
    return legacyVariations[0];
  }
  
  // Default to wildcard (allow all) - NOT recommended for production
  // This should be overridden with proper environment variables
  // Log a warning in production
  if (process.env.NODE_ENV === "production") {
    console.warn("WARNING: ALLOWED_ORIGINS not set. Using wildcard '*' which allows all origins.");
    console.warn("Set it via: firebase functions:secrets:set ALLOWED_ORIGINS");
  }
  return "*";
};

export const config = {
  nodeEnv: process.env.NODE_ENV || "development",
  allowedOrigins: getAllowedOrigins(),
  firestoreEmulatorHost: process.env.FIRESTORE_EMULATOR_HOST || "127.0.0.1:8082",
  isDevelopment: process.env.NODE_ENV !== "production",
  maxInstances: validateEnv(),
};

// Log configuration on startup (for debugging)
if (!config.isDevelopment) {
  console.log("Production Configuration:", {
    nodeEnv: config.nodeEnv,
    allowedOrigins: config.allowedOrigins,
    maxInstances: config.maxInstances,
  });
}
