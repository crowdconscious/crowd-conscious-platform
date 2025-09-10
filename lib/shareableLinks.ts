
// Utility functions for shareable links across all content types
export const getShareableBaseUrl = (): string => {
  // Always use the custom domain for external sharing
  return 'https://app.crowdconscious.app';
};

export const generateShareableUrl = (linkToken: string): string => {
  return `${getShareableBaseUrl()}/shared/${linkToken}`;
};

export const contentTypeRoutes = {
  poll: 'polls',
  event: 'events', 
  challenge: 'challenges',
  post: 'posts',
  achievement: 'achievements'
} as const;

export type ShareableContentType = keyof typeof contentTypeRoutes;

export const validateContentType = (type: string): type is ShareableContentType => {
  return Object.keys(contentTypeRoutes).includes(type);
};
