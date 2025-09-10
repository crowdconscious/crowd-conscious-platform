
import { ShareableContent, generateShareableUrl } from './socialSharing';
import type { Event } from '@/types/event';
import type { Challenge } from '@/types/challenge';
import type { CommunityPost } from '@/hooks/useCommunityPosts';
import type { CertificationApplication } from '@/types/certificationApplication';

const PLATFORM_NAME = "Crowd Conscious";
const PLATFORM_URL = "https://crowdconscious.com";

export const createEventShareContent = (event: Event): ShareableContent => {
  return {
    title: `Join us for: ${event.title}`,
    description: `${event.description || `Event on ${new Date(event.event_date).toLocaleDateString()}`}\n\nDiscover more sustainability events on ${PLATFORM_NAME}! 🌱`,
    url: generateShareableUrl('events', event.id),
    hashtags: ['sustainability', 'community', 'event', 'CrowdConscious']
  };
};

export const createChallengeShareContent = (challenge: Challenge): ShareableContent => {
  return {
    title: `Take on the challenge: ${challenge.title}`,
    description: `${challenge.description || 'Join this sustainability challenge!'}\n\nJoin the sustainability movement on ${PLATFORM_NAME}! 🌍`,
    url: generateShareableUrl('challenges', challenge.id),
    hashtags: ['sustainability', 'challenge', 'community', 'CrowdConscious']
  };
};

export const createPostShareContent = (post: CommunityPost): ShareableContent => {
  const postTypeEmoji = post.post_type === 'tip' ? '💡' : post.post_type === 'question' ? '❓' : '💬';
  
  return {
    title: `${postTypeEmoji} ${post.content.substring(0, 100)}${post.content.length > 100 ? '...' : ''}`,
    description: `Shared from ${PLATFORM_NAME} community by ${post.profiles?.full_name || 'Community Member'}.\n\nJoin our sustainability community! 🌱`,
    url: generateShareableUrl('posts', post.id),
    hashtags: ['sustainability', 'community', post.post_type, 'CrowdConscious']
  };
};

export const createPollShareContent = (poll: any): ShareableContent => {
  return {
    title: `Vote on: ${poll.question}`,
    description: `${poll.description || 'Share your opinion on this community poll!'}\n\nMake your voice heard on ${PLATFORM_NAME}! 🗳️`,
    url: generateShareableUrl('polls', poll.id),
    hashtags: ['sustainability', 'community', 'poll', 'CrowdConscious']
  };
};

export const createAchievementShareContent = (achievementType: string, achievementName: string, userProfile: any): ShareableContent => {
  const emoji = achievementType === 'certification' ? '🏆' : '🎯';
  
  return {
    title: `${emoji} I just earned: ${achievementName}!`,
    description: `Celebrating my sustainability journey with ${PLATFORM_NAME}! Join me on the path to a greener future. 🌱\n\n${PLATFORM_URL}`,
    url: generateShareableUrl('profile', userProfile.id),
    hashtags: ['sustainability', 'achievement', 'certification', 'green', 'CrowdConscious']
  };
};

export const createCertificateShareContent = (certification: CertificationApplication): ShareableContent => {
  const certificationName = certification.certifications?.name || 'Sustainability Certification';
  const businessName = certification.business_locations?.name || 'My Business';
  
  return {
    title: `🏆 ${businessName} just earned: ${certificationName}!`,
    description: `We're proud to announce our sustainability certification! 🌱\n\nVerified through ${PLATFORM_NAME} - the platform connecting conscious businesses and communities.\n\n${PLATFORM_URL}`,
    url: certification.certificate_url || PLATFORM_URL,
    hashtags: ['sustainability', 'certification', 'green', 'business', 'CrowdConscious']
  };
};
