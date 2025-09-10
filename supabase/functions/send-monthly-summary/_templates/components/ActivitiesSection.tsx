
import { Section, Heading, Text } from 'npm:@react-email/components@0.0.22';
import * as React from 'npm:react@18.3.1';
import { emailStyles } from '../styles.ts';

interface RecentActivity {
  type: 'event' | 'poll' | 'feedback' | 'certification';
  title: string;
  date: string;
  description?: string;
}

interface ActivitiesSectionProps {
  recentActivities: RecentActivity[];
}

export const ActivitiesSection = ({ recentActivities }: ActivitiesSectionProps) => {
  if (recentActivities.length === 0) return null;

  return (
    <Section style={emailStyles.activitiesSection}>
      <Heading style={emailStyles.h2}>Recent Activities</Heading>
      {recentActivities.slice(0, 5).map((activity, index) => (
        <div key={index} style={emailStyles.activityItem}>
          <Text style={emailStyles.activityTitle}>{activity.title}</Text>
          <Text style={emailStyles.activityDate}>{activity.date}</Text>
          {activity.description && (
            <Text style={emailStyles.activityDescription}>{activity.description}</Text>
          )}
        </div>
      ))}
    </Section>
  );
};
