// Utility functions for creating shareable content

interface AchievementData {
  title: string;
  description: string;
  icon?: string;
  date?: string;
}

export function createAchievementShareContent(
  type: 'certification' | 'challenge',
  achievement: AchievementData
) {
  const baseText = type === 'certification' 
    ? `🎉 Just earned my ${achievement.title} certification!`
    : `✨ Completed the ${achievement.title} challenge!`;
  
  const text = `${baseText} 
${achievement.description}

Making a positive impact in my community! 🌱

#CrowdConscious #SustainabilityJourney #CommunityImpact`;

  const url = typeof window !== 'undefined' ? window.location.origin : 'https://crowdconscious.app';
  
  return {
    text,
    url,
    title: achievement.title,
    hashtags: ['CrowdConscious', 'SustainabilityJourney', 'CommunityImpact']
  };
}

export function createEventShareContent(
  eventTitle: string,
  eventDescription: string,
  eventDate?: string
) {
  const text = `🌱 Join me at "${eventTitle}"!

${eventDescription}

${eventDate ? `📅 ${new Date(eventDate).toLocaleDateString()}` : ''}

Let's make a positive impact together! 

#CrowdConscious #CommunityEvent #SustainabilityAction`;

  const url = typeof window !== 'undefined' ? window.location.href : 'https://crowdconscious.app';
  
  return {
    text,
    url,
    title: eventTitle,
    hashtags: ['CrowdConscious', 'CommunityEvent', 'SustainabilityAction']
  };
}

export function createCommunityShareContent(
  communityName: string,
  communityDescription: string,
  memberCount?: number
) {
  const text = `🏘️ Just joined the "${communityName}" community!

${communityDescription}

${memberCount ? `Join ${memberCount} other community members` : 'Join us'} in making a positive impact!

#CrowdConscious #CommunityOrganizing #LocalImpact`;

  const url = typeof window !== 'undefined' ? window.location.href : 'https://crowdconscious.app';
  
  return {
    text,
    url,
    title: `Join ${communityName}`,
    hashtags: ['CrowdConscious', 'CommunityOrganizing', 'LocalImpact']
  };
}
