import express from "express";
import cors from "cors";
import { config } from "./config/env";
import jobsRoutes from "./routes/jobs.routes";
import { errorHandler } from "./middleware/errorHandler";
import { requestLogger } from "./middleware/requestLogger";
import { generalRateLimit } from "./middleware/rateLimit";
import { AppError } from "./types";
import { HTTP_STATUS, LIMITS } from "./constants";

const app = express();

if (!config.isDevelopment) {
  app.set('trust proxy', 1);
  app.use((req, res, next) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('X-Frame-Options', 'DENY');
    res.setHeader('X-XSS-Protection', '1; mode=block');
    res.setHeader('Strict-Transport-Security', 'max-age=31536000; includeSubDomains');
    next();
  });
}

// Enable CORS for all origins in development
const corsOptions = {
  origin: (origin: string | undefined, callback: (err: Error | null, allow?: boolean) => void) => {
    if (config.isDevelopment) {
      // Allow requests with no origin (like mobile apps or curl requests) or localhost
      if (!origin || origin.startsWith('http://localhost') || origin.startsWith('http://127.0.0.1')) {
        callback(null, true);
      } else {
        callback(new Error('Not allowed by CORS'));
      }
    } else {
      // Production: Check allowed origins
      const allowedOrigins = config.allowedOrigins === "*" 
        ? ["*"] 
        : config.allowedOrigins.split(",").map(o => o.trim());
      
      // If wildcard is allowed, allow all origins
      if (allowedOrigins.includes("*")) {
        callback(null, true);
        return;
      }
      
      // Allow requests with no origin (like mobile apps or Postman)
      if (!origin) {
        console.warn("CORS: Request with no origin header");
        // In production, you might want to reject requests with no origin
        // For now, we'll allow them but log a warning
        callback(null, true);
        return;
      }
      
      // Check if origin is in allowed list
      if (allowedOrigins.includes(origin)) {
        callback(null, true);
      } else {
        console.error("CORS: Origin not allowed", {
          origin,
          allowedOrigins,
          config: config.allowedOrigins
        });
        callback(new Error(`Origin ${origin} not allowed by CORS policy`));
      }
    }
  },
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization', 'x-user-id'],
  exposedHeaders: ['Content-Type'],
  preflightContinue: false,
  optionsSuccessStatus: 204
};

// Apply CORS middleware - this handles OPTIONS requests automatically
app.use(cors(corsOptions));

app.use(express.json({ limit: LIMITS.BODY_SIZE }));

// Rate limiting - skip OPTIONS requests
app.use((req, res, next) => {
  if (req.method === 'OPTIONS') {
    return next();
  }
  generalRateLimit(req, res, next);
});
app.use(requestLogger);

app.get("/test", (req, res) => {
  res.json({ 
    success: true, 
    message: "Test endpoint working",
    timestamp: new Date().toISOString()
  });
});

app.get("/", (req, res) => {
  res.json({ 
    success: true, 
    message: "CareerFlow API is running",
    timestamp: new Date().toISOString(),
    environment: config.nodeEnv
  });
});

app.get("/health", async (req, res, next) => {
  try {
    const health = {
      success: true,
      status: "healthy",
      timestamp: new Date().toISOString(),
      environment: config.nodeEnv,
      version: "1.0.0",
      uptime: process.uptime(),
      memory: process.memoryUsage()
    };
    
    res.json(health);
  } catch (error) {
    console.error('Health check error:', error);
    next(new AppError(HTTP_STATUS.SERVICE_UNAVAILABLE, "Service unavailable"));
  }
});

app.use("/jobs", jobsRoutes);

app.use((req, res, next) => {
  next(new AppError(HTTP_STATUS.NOT_FOUND, `Route ${req.method} ${req.path} not found`));
});

app.use(errorHandler);

export default app;
