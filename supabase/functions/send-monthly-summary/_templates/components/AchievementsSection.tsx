
import { Section, Heading, Text } from 'npm:@react-email/components@0.0.22';
import * as React from 'npm:react@18.3.1';
import { emailStyles } from '../styles.ts';

interface AchievementsSectionProps {
  achievements: string[];
}

export const AchievementsSection = ({ achievements }: AchievementsSectionProps) => {
  if (achievements.length === 0) return null;

  return (
    <Section style={emailStyles.achievementsSection}>
      <Heading style={emailStyles.h2}>🏆 Achievements Unlocked</Heading>
      {achievements.map((achievement, index) => (
        <Text key={index} style={emailStyles.achievementItem}>
          • {achievement}
        </Text>
      ))}
    </Section>
  );
};
