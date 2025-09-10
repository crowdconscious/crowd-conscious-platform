
interface RateLimitEntry {
  attempts: number;
  lastAttempt: number;
  blockedUntil?: number;
}

class RateLimiter {
  private attempts: Map<string, RateLimitEntry> = new Map();
  private maxAttempts: number;
  private windowMs: number;
  private blockDurationMs: number;

  constructor(maxAttempts = 5, windowMs = 15 * 60 * 1000, blockDurationMs = 30 * 60 * 1000) {
    this.maxAttempts = maxAttempts;
    this.windowMs = windowMs;
    this.blockDurationMs = blockDurationMs;
  }

  isBlocked(identifier: string): boolean {
    const entry = this.attempts.get(identifier);
    if (!entry) return false;

    const now = Date.now();
    
    // Check if still blocked
    if (entry.blockedUntil && now < entry.blockedUntil) {
      return true;
    }
    
    // Reset if block period has expired
    if (entry.blockedUntil && now >= entry.blockedUntil) {
      this.attempts.delete(identifier);
      return false;
    }

    return false;
  }

  recordAttempt(identifier: string, success: boolean): boolean {
    const now = Date.now();
    let entry = this.attempts.get(identifier);

    if (!entry) {
      entry = { attempts: 0, lastAttempt: now };
    }

    // Reset attempts if window has expired
    if (now - entry.lastAttempt > this.windowMs) {
      entry.attempts = 0;
    }

    if (success) {
      // Reset on successful attempt
      this.attempts.delete(identifier);
      return true;
    }

    // Increment failed attempts
    entry.attempts++;
    entry.lastAttempt = now;

    // Block if max attempts exceeded
    if (entry.attempts >= this.maxAttempts) {
      entry.blockedUntil = now + this.blockDurationMs;
    }

    this.attempts.set(identifier, entry);
    return entry.attempts < this.maxAttempts;
  }

  getRemainingAttempts(identifier: string): number {
    const entry = this.attempts.get(identifier);
    if (!entry) return this.maxAttempts;
    
    const now = Date.now();
    
    // Reset if window expired
    if (now - entry.lastAttempt > this.windowMs) {
      return this.maxAttempts;
    }
    
    return Math.max(0, this.maxAttempts - entry.attempts);
  }

  getBlockTimeRemaining(identifier: string): number {
    const entry = this.attempts.get(identifier);
    if (!entry?.blockedUntil) return 0;
    
    return Math.max(0, entry.blockedUntil - Date.now());
  }
}

// Export singleton instance for auth rate limiting
export const authRateLimiter = new RateLimiter(5, 15 * 60 * 1000, 30 * 60 * 1000);

// Helper function to get client identifier (IP-like)
export const getClientIdentifier = (): string => {
  // In a real app, you'd use the actual IP address
  // For now, we'll use a browser fingerprint
  const fingerprint = [
    navigator.userAgent,
    navigator.language,
    screen.width,
    screen.height,
    new Date().getTimezoneOffset()
  ].join('|');
  
  // Simple hash function
  let hash = 0;
  for (let i = 0; i < fingerprint.length; i++) {
    const char = fingerprint.charCodeAt(i);
    hash = ((hash << 5) - hash) + char;
    hash = hash & hash; // Convert to 32-bit integer
  }
  
  return `client_${Math.abs(hash)}`;
};
