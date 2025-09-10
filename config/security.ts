
export const securityConfig = {
  // Enhanced password requirements
  password: {
    minLength: 12, // Increased from 8 to 12
    requireUppercase: true,
    requireLowercase: true,
    requireNumbers: true,
    requireSpecialChars: true,
    maxLength: 128,
    preventReuse: 5, // Prevent reusing last 5 passwords
  },
  
  // Enhanced rate limiting settings
  rateLimiting: {
    auth: {
      maxAttempts: 5,
      windowMs: 15 * 60 * 1000, // 15 minutes
      blockDurationMs: 30 * 60 * 1000, // 30 minutes
    },
    passwordReset: {
      maxAttempts: 3,
      windowMs: 60 * 60 * 1000, // 1 hour
      blockDurationMs: 4 * 60 * 60 * 1000, // 4 hours
    },
    api: {
      maxRequests: 100,
      windowMs: 60 * 1000, // 1 minute
    },
  },
  
  // Input validation
  validation: {
    maxNameLength: 100,
    maxEmailLength: 254,
    maxPhoneLength: 20,
    maxBusinessNameLength: 100,
    maxDescriptionLength: 1000,
    maxCommentLength: 500,
  },
  
  // Content security
  content: {
    allowedTags: ['p', 'br', 'strong', 'em', 'u', 'ol', 'ul', 'li'],
    maxFileSize: 5 * 1024 * 1024, // 5MB
    allowedFileTypes: ['image/jpeg', 'image/png', 'image/webp'],
  },
  
  // Session management
  session: {
    timeoutMs: 8 * 60 * 60 * 1000, // Reduced from 24 hours to 8 hours
    extendOnActivity: true,
    secureCookies: true,
    maxConcurrentSessions: 3, // Limit concurrent sessions
  },
  
  // Audit logging
  audit: {
    retentionDays: 90,
    maxLogsPerUser: 1000,
    enableIntegrityCheck: true,
  },
} as const;

export type SecurityConfig = typeof securityConfig;
