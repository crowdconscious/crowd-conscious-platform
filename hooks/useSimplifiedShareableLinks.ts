
import { useShareableLinkCreation } from './shareable-links/useShareableLinkCreation';
import { useShareableLinkRetrieval } from './shareable-links/useShareableLinkRetrieval';

export type { ShareableContentType, ShareableLink } from './shareable-links/useShareableLinkCreation';

export const useSimplifiedShareableLinks = () => {
  const { createShareableLink, isLoading } = useShareableLinkCreation();
  const { getShareableLinkByToken } = useShareableLinkRetrieval();
  
  return {
    createShareableLink,
    getShareableLinkByToken,
    isLoading
  };
};
