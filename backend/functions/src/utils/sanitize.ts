export const sanitizeString = (input: string): string => {
  return input
    .replace(/[<>"'`]/g, "")
    .replace(/javascript:/gi, "")
    .replace(/on\w+=/gi, "")
    .trim();
};

export const sanitizeObject = <T>(obj: T): T => {
  if (typeof obj === "string") {
    return sanitizeString(obj) as T;
  }
  
  if (Array.isArray(obj)) {
    return obj.map(sanitizeObject) as T;
  }
  
  if (obj && typeof obj === "object") {
    const sanitized: Record<string, unknown> = {};
    for (const key in obj) {
      if (Object.prototype.hasOwnProperty.call(obj, key)) {
        const value = (obj as Record<string, unknown>)[key];
        // Skip sanitization for URL fields - they need to remain valid
        if (key === 'url' && typeof value === 'string') {
          sanitized[key] = value.trim();
        } else {
          sanitized[key] = sanitizeObject(value);
        }
      }
    }
    return sanitized as T;
  }
  
  return obj;
};
