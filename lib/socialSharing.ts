
export interface ShareableContent {
  title: string;
  description?: string;
  url: string;
  hashtags?: string[];
  imageUrl?: string;
}

export const generateShareableUrl = (contentType: string, contentId: string): string => {
  const baseUrl = window.location.origin;
  return `${baseUrl}/${contentType}/${contentId}`;
};

export const formatShareText = (content: ShareableContent): string => {
  const { title, description, hashtags = [] } = content;
  const hashtagString = hashtags.length > 0 ? ` ${hashtags.map(tag => `#${tag}`).join(' ')}` : '';
  
  if (description && description.length > 0) {
    return `${title}\n\n${description}${hashtagString}`;
  }
  
  return `${title}${hashtagString}`;
};

export const shareOnTwitter = (content: ShareableContent): void => {
  const text = formatShareText(content);
  const url = `https://twitter.com/intent/tweet?text=${encodeURIComponent(text)}&url=${encodeURIComponent(content.url)}`;
  window.open(url, '_blank', 'width=550,height=420,scrollbars=yes,resizable=yes');
};

export const shareOnLinkedIn = (content: ShareableContent): void => {
  const url = `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(content.url)}`;
  window.open(url, '_blank', 'width=550,height=420,scrollbars=yes,resizable=yes');
};

export const shareOnFacebook = (content: ShareableContent): void => {
  const url = `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(content.url)}`;
  window.open(url, '_blank', 'width=550,height=420,scrollbars=yes,resizable=yes');
};

export const shareViaWebAPI = async (content: ShareableContent): Promise<boolean> => {
  if (!navigator.share) {
    return false;
  }
  
  try {
    await navigator.share({
      title: content.title,
      text: content.description,
      url: content.url
    });
    return true;
  } catch (error) {
    console.log('Web Share API error:', error);
    return false;
  }
};
