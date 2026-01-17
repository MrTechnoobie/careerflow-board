const rateLimitStore = new Map<string, { count: number; resetTime: number }>();

const cleanupStore = () => {
  const now = Date.now();
  for (const [key, value] of rateLimitStore.entries()) {
    if (now > value.resetTime) {
      rateLimitStore.delete(key);
    }
  }
};

const createRateLimiter = (maxRequests: number, windowMs: number) => {
  return (req: any, res: any, next: any) => {
    if (req.method === 'OPTIONS') {
      return next();
    }
    
    const identifier = req.headers['x-user-id'] || req.ip || 'anonymous';
    const now = Date.now();
    
    if (rateLimitStore.size > 10000) cleanupStore();
    
    const record = rateLimitStore.get(identifier);
    
    if (!record || now > record.resetTime) {
      rateLimitStore.set(identifier, { count: 1, resetTime: now + windowMs });
      return next();
    }
    
    if (record.count >= maxRequests) {
      return res.status(429).json({
        success: false,
        error: "Too many requests, please try again later"
      });
    }
    
    record.count++;
    next();
  };
};

export const generalRateLimit = createRateLimiter(200, 60000);
export const strictRateLimit = createRateLimiter(50, 60000);