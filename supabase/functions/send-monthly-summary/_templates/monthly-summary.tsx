
import {
  Body,
  Container,
  Head,
  Html,
  Preview,
} from 'npm:@react-email/components@0.0.22'
import * as React from 'npm:react@18.3.1'
import { emailStyles } from './styles.ts'
import { EmailHeader } from './components/EmailHeader.tsx'
import { StatsSection } from './components/StatsSection.tsx'
import { AchievementsSection } from './components/AchievementsSection.tsx'
import { ActivitiesSection } from './components/ActivitiesSection.tsx'
import { CTASection } from './components/CTASection.tsx'
import { EmailFooter } from './components/EmailFooter.tsx'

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

interface RecentActivity {
  type: 'event' | 'poll' | 'feedback' | 'certification';
  title: string;
  date: string;
  description?: string;
}

interface MonthlySummaryEmailProps {
  userName: string;
  userEmail: string;
  month: string;
  year: string;
  isPro: boolean;
  stats: MonthlyStats;
  recentActivities: RecentActivity[];
  achievements: string[];
}

export const MonthlySummaryEmail = ({
  userName,
  month,
  year,
  isPro,
  stats,
  recentActivities,
  achievements,
}: MonthlySummaryEmailProps) => (
  <Html>
    <Head />
    <Preview>Your {month} {year} Conscious Community Summary</Preview>
    <Body style={emailStyles.main}>
      <Container style={emailStyles.container}>
        <EmailHeader userName={userName} month={month} year={year} />
        
        <StatsSection stats={stats} isPro={isPro} />
        
        <AchievementsSection achievements={achievements} />
        
        <ActivitiesSection recentActivities={recentActivities} />
        
        <CTASection />
        
        <EmailFooter />
      </Container>
    </Body>
  </Html>
)

export default MonthlySummaryEmail
