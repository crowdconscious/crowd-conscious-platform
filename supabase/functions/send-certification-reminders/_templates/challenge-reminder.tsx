
import {
  Body,
  Container,
  Head,
  Heading,
  Html,
  Preview,
  Text,
  Link,
  Section,
} from 'npm:@react-email/components@0.0.17';
import * as React from 'npm:react@18.2.0';

interface ChallengeReminderEmailProps {
  businessName: string;
  certificationName: string;
  interactionCount: number;
  requiredInteractions: number;
  endDate: string;
  ownerName: string;
}

export const ChallengeReminderEmail = ({
  businessName,
  certificationName,
  interactionCount,
  requiredInteractions,
  endDate,
  ownerName,
}: ChallengeReminderEmailProps) => {
    const progress = Math.min(100, Math.round((interactionCount / requiredInteractions) * 100));
    const appUrl = 'https://app.crowdconscious.app/landing';

    return (
        <Html>
        <Head />
        <Preview>Your weekly certification challenge reminder</Preview>
        <Body style={main}>
            <Container style={container}>
            <Heading style={h1}>Keep up the great work!</Heading>
            <Text style={text}>
                Hi {ownerName},
            </Text>
            <Text style={text}>
                This is a friendly reminder about your active certification challenge for <strong>{businessName}</strong>.
                You're making progress towards earning the <strong>{certificationName}</strong> certification!
            </Text>

            <Section style={card}>
                <Text style={cardHeader}>Your Challenge Progress</Text>
                <Text style={progressLabel}>Progress: {interactionCount} / {requiredInteractions} interactions</Text>
                <div style={progressBarContainer}>
                    <div style={{...progressBar, width: `${progress}%`}}></div>
                </div>
                <Text style={dateText}>
                    This challenge period ends on: <strong>{new Date(endDate).toLocaleDateString()}</strong>.
                </Text>
            </Section>

            <Text style={text}>
                To meet your goal, continue engaging with the community by posting, commenting, and participating in events and polls.
            </Text>

            <Link
                href={appUrl}
                target="_blank"
                style={button}
            >
                Go to Dashboard
            </Link>

            <Text style={footerText}>
                You received this email because you have an active certification challenge.
                <br />
                The Crowd Conscious Team
            </Text>
            </Container>
        </Body>
        </Html>
    )
};

export default ChallengeReminderEmail;


// Styles
const main = {
    backgroundColor: '#f6f9fc',
    fontFamily: '-apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,"Helvetica Neue",Ubuntu,sans-serif',
};

const container = {
    backgroundColor: '#ffffff',
    margin: '0 auto',
    padding: '20px 0 48px',
    marginBottom: '64px',
    border: '1px solid #e0e0e0',
    borderRadius: '5px',
};

const h1 = {
    color: '#1d2d3d',
    fontSize: '28px',
    fontWeight: 'bold',
    margin: '40px 0',
    padding: '0',
    textAlign: 'center' as const,
};

const text = {
    color: '#3c4858',
    fontSize: '16px',
    lineHeight: '24px',
    margin: '0 20px 20px',
};

const card = {
    border: '1px solid #e0e0e0',
    borderRadius: '8px',
    padding: '20px',
    margin: '0 20px 20px',
    backgroundColor: '#fafafa',
};

const cardHeader = {
    fontSize: '18px',
    fontWeight: 'bold',
    color: '#1d2d3d',
    margin: '0 0 10px 0',
};

const progressLabel = {
    fontSize: '14px',
    color: '#3c4858',
    margin: '0 0 5px 0',
};

const progressBarContainer = {
    height: '10px',
    width: '100%',
    backgroundColor: '#e0e0e0',
    borderRadius: '5px',
    overflow: 'hidden',
    marginTop: '5px',
};

const progressBar = {
    height: '10px',
    backgroundColor: '#2754C5',
};

const dateText = {
    fontSize: '12px',
    color: '#666',
    marginTop: '10px',
};

const button = {
    backgroundColor: '#2754C5',
    borderRadius: '5px',
    color: '#fff',
    fontSize: '16px',
    fontWeight: 'bold',
    textDecoration: 'none',
    textAlign: 'center' as const,
    display: 'block',
    width: '200px',
    padding: '12px',
    margin: '20px auto',
};

const footerText = {
    ...text,
    fontSize: '12px',
    color: '#ababab',
    margin: '20px',
    textAlign: 'center' as const,
};
