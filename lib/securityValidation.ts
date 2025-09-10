import { logAdminAction, AUDIT_ACTIONS } from './auditLogging';

export interface SecurityValidationResult {
  isValid: boolean;
  errors: string[];
  warnings?: string[];
  severity: 'low' | 'medium' | 'high' | 'critical';
}

export const validateBusinessData = (data: any, userId?: string): SecurityValidationResult => {
  const errors: string[] = [];
  const warnings: string[] = [];
  let severity: 'low' | 'medium' | 'high' | 'critical' = 'low';

  // Required field validation
  if (!data.name?.trim()) {
    errors.push('Business name is required');
    severity = 'high';
  } else if (data.name.length > 100) {
    errors.push('Business name must be less than 100 characters');
    severity = 'medium';
  }

  // SQL injection detection
  const sqlPatterns = [
    /(\bSELECT\b|\bINSERT\b|\bUPDATE\b|\bDELETE\b|\bDROP\b|\bCREATE\b|\bALTER\b)/i,
    /(\bUNION\b|\bOR\b\s+\d+\s*=\s*\d+|\bAND\b\s+\d+\s*=\s*\d+)/i,
    /(--|\/\*|\*\/|;)/
  ];

  const fields = ['name', 'description', 'address', 'email'];
  fields.forEach(field => {
    const value = data[field];
    if (value && typeof value === 'string') {
      sqlPatterns.forEach(pattern => {
        if (pattern.test(value)) {
          errors.push(`Potential SQL injection detected in ${field}`);
          severity = 'critical';
          
          // Log security violation
          if (userId) {
            logAdminAction({
              user_id: userId,
              action: AUDIT_ACTIONS.SECURITY_VIOLATION,
              resource_type: 'business_validation',
              details: {
                field,
                pattern: pattern.toString(),
                value: value.substring(0, 100) // Log only first 100 chars
              }
            });
          }
        }
      });
    }
  });

  // XSS detection
  const xssPatterns = [
    /<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi,
    /javascript:/i,
    /on\w+\s*=/i,
    /<iframe/i,
    /<object/i,
    /<embed/i
  ];

  fields.forEach(field => {
    const value = data[field];
    if (value && typeof value === 'string') {
      xssPatterns.forEach(pattern => {
        if (pattern.test(value)) {
          errors.push(`Potential XSS detected in ${field}`);
          severity = 'critical';
          
          if (userId) {
            logAdminAction({
              user_id: userId,
              action: AUDIT_ACTIONS.SECURITY_VIOLATION,
              resource_type: 'business_validation',
              details: {
                field,
                violation_type: 'xss',
                value: value.substring(0, 100)
              }
            });
          }
        }
      });
    }
  });

  // Email validation
  if (data.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email)) {
    errors.push('Invalid email format');
    severity = Math.max(severity === 'low' ? 1 : severity === 'medium' ? 2 : severity === 'high' ? 3 : 4, 2) === 2 ? 'medium' : severity;
  }

  // Phone validation
  if (data.phone) {
    const cleanPhone = data.phone.replace(/\D/g, '');
    if (cleanPhone.length < 10 || cleanPhone.length > 15) {
      errors.push('Phone number must be between 10-15 digits');
      severity = Math.max(severity === 'low' ? 1 : severity === 'medium' ? 2 : severity === 'high' ? 3 : 4, 1) === 1 ? 'low' : severity;
    }
  }

  // URL validation
  if (data.website) {
    try {
      const url = new URL(data.website);
      if (!['http:', 'https:'].includes(url.protocol)) {
        errors.push('Website URL must use HTTP or HTTPS protocol');
        severity = Math.max(severity === 'low' ? 1 : severity === 'medium' ? 2 : severity === 'high' ? 3 : 4, 2) === 2 ? 'medium' : severity;
      }
    } catch {
      errors.push('Invalid website URL format');
      severity = Math.max(severity === 'low' ? 1 : severity === 'medium' ? 2 : severity === 'high' ? 3 : 4, 2) === 2 ? 'medium' : severity;
    }
  }

  return {
    isValid: errors.length === 0,
    errors,
    warnings,
    severity
  };
};

export const detectSuspiciousActivity = (userAgent?: string, ipAddress?: string, userId?: string): boolean => {
  if (!userAgent) return false;
  
  // Detect potential bot activity
  const botPatterns = [
    /bot|crawler|spider|scraper/i,
    /curl|wget|python-requests/i,
    /^$/
  ];
  
  const isSuspicious = botPatterns.some(pattern => pattern.test(userAgent));
  
  if (isSuspicious && userId) {
    logAdminAction({
      user_id: userId,
      action: AUDIT_ACTIONS.SUSPICIOUS_ACTIVITY,
      resource_type: 'user_agent',
      details: {
        user_agent: userAgent,
        ip_address: ipAddress,
        detected_patterns: botPatterns.filter(p => p.test(userAgent)).map(p => p.toString())
      }
    });
  }
  
  return isSuspicious;
};

export const validateFileUpload = (file: File, userId?: string): SecurityValidationResult => {
  const errors: string[] = [];
  const warnings: string[] = [];
  let severity: 'low' | 'medium' | 'high' | 'critical' = 'low';

  // File size validation
  const maxSize = 5 * 1024 * 1024; // 5MB
  if (file.size > maxSize) {
    errors.push('File size exceeds 5MB limit');
    severity = 'medium';
  }

  // File type validation
  const allowedTypes = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'];
  if (!allowedTypes.includes(file.type)) {
    errors.push('File type not allowed. Only JPEG, PNG, WebP, and GIF files are supported');
    severity = 'high';
  }

  // Filename validation
  const dangerousExtensions = ['.exe', '.bat', '.cmd', '.scr', '.pif', '.com', '.js', '.jar', '.php', '.asp'];
  const filename = file.name.toLowerCase();
  
  if (dangerousExtensions.some(ext => filename.endsWith(ext))) {
    errors.push('Dangerous file extension detected');
    severity = 'critical';
    
    if (userId) {
      logAdminAction({
        user_id: userId,
        action: AUDIT_ACTIONS.SECURITY_VIOLATION,
        resource_type: 'file_upload',
        details: {
          filename: file.name,
          size: file.size,
          type: file.type,
          violation: 'dangerous_extension'
        }
      });
    }
  }

  return {
    isValid: errors.length === 0,
    errors,
    warnings,
    severity
  };
};