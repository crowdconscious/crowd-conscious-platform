
import { Section, Heading, Row, Column, Text, Hr } from 'npm:@react-email/components@0.0.22';
import * as React from 'npm:react@18.3.1';
import { emailStyles } from '../styles.ts';

interface MonthlyStats {
  eventsJoined: number;
  pollsAnswered: number;
  feedbackSubmitted: number;
  eventsCreated?: number;
  pollsCreated?: number;
  totalEventSubscriptions?: number;
  totalPollVotes?: number;
  businessCertifications?: number;
  averageRating?: number;
}

interface StatsSectionProps {
  stats: MonthlyStats;
  isPro: boolean;
}

export const StatsSection = ({ stats, isPro }: StatsSectionProps) => (
  <Section style={emailStyles.statsSection}>
    <Heading style={emailStyles.h2}>Your Activity This Month</Heading>
    
    <Row>
      <Column style={emailStyles.statColumn}>
        <Text style={emailStyles.statNumber}>{stats.eventsJoined}</Text>
        <Text style={emailStyles.statLabel}>Events Joined</Text>
      </Column>
      <Column style={emailStyles.statColumn}>
        <Text style={emailStyles.statNumber}>{stats.pollsAnswered}</Text>
        <Text style={emailStyles.statLabel}>Polls Answered</Text>
      </Column>
      <Column style={emailStyles.statColumn}>
        <Text style={emailStyles.statNumber}>{stats.feedbackSubmitted}</Text>
        <Text style={emailStyles.statLabel}>Feedback Given</Text>
      </Column>
    </Row>

    {isPro && (
      <>
        <Hr style={emailStyles.divider} />
        <Heading style={emailStyles.h3}>Pro User Impact</Heading>
        <Row>
          <Column style={emailStyles.statColumn}>
            <Text style={emailStyles.statNumber}>{stats.eventsCreated || 0}</Text>
            <Text style={emailStyles.statLabel}>Events Created</Text>
          </Column>
          <Column style={emailStyles.statColumn}>
            <Text style={emailStyles.statNumber}>{stats.pollsCreated || 0}</Text>
            <Text style={emailStyles.statLabel}>Polls Created</Text>
          </Column>
          <Column style={emailStyles.statColumn}>
            <Text style={emailStyles.statNumber}>{stats.totalPollVotes || 0}</Text>
            <Text style={emailStyles.statLabel}>Poll Responses Received</Text>
          </Column>
        </Row>
        <Row>
          <Column style={emailStyles.statColumn}>
            <Text style={emailStyles.statNumber}>{stats.totalEventSubscriptions || 0}</Text>
            <Text style={emailStyles.statLabel}>Event Registrations Received</Text>
          </Column>
        </Row>
        
        {stats.averageRating && (
          <Text style={emailStyles.text}>
            Your businesses received an average rating of <strong>{stats.averageRating}/5</strong> this month! 🌟
          </Text>
        )}
      </>
    )}
  </Section>
);
