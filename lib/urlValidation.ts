
export const validateUrl = (url: string): boolean => {
  if (!url.trim()) return true; // Empty URLs are valid (optional field)
  
  try {
    const parsedUrl = new URL(url);
    // Only allow http and https protocols
    return parsedUrl.protocol === 'http:' || parsedUrl.protocol === 'https:';
  } catch {
    return false;
  }
};

export const formatUrl = (url: string): string => {
  if (!url.trim()) return url;
  
  // Add https:// if no protocol is specified
  if (!url.match(/^https?:\/\//)) {
    return `https://${url}`;
  }
  
  return url;
};

export const isValidUrl = (url: string): boolean => {
  const formatted = formatUrl(url);
  return validateUrl(formatted);
};
