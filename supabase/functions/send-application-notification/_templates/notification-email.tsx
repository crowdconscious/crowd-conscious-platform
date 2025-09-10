
import React from 'npm:react@18.2.0';
import { Html, Head, Preview, Body, Container, Heading, Text, Link, Section } from 'npm:@react-email/components@0.0.22';

interface ApplicationNotificationEmailProps {
  applicationId: string;
  businessName: string;
  certificationName: string;
  applicantName: string;
  applicationMessage?: string;
  adminDashboardUrl: string;
}

export const ApplicationNotificationEmail: React.FC<ApplicationNotificationEmailProps> = ({
  applicationId,
  businessName,
  certificationName,
  applicantName,
  applicationMessage,
  adminDashboardUrl,
}) => {
  return (
    <Html>
      <Head />
      <Preview>New Certification Application Submitted</Preview>
      <Body style={main}>
        <Container style={container}>
          <Heading style={heading}>New Certification Application</Heading>
          <Text style={paragraph}>A new application has been submitted and requires your review.</Text>
          
          <Section style={infoSection}>
            <Text><strong>Applicant:</strong> {applicantName}</Text>
            <Text><strong>Business:</strong> {businessName}</Text>
            <Text><strong>Certification:</strong> {certificationName}</Text>
          </Section>

          {applicationMessage && (
            <Section>
              <Heading as="h2" style={subHeading}>Application Message</Heading>
              <Text style={messageBox}>{applicationMessage}</Text>
            </Section>
          )}

          <Section style={{ textAlign: 'center', marginTop: '32px' }}>
            <Link
              style={button}
              href={`${adminDashboardUrl}#application-${applicationId}`}
            >
              Review Application
            </Link>
          </Section>

          <Text style={footer}>
            This is an automated notification from the Crowd Conscious platform.
          </Text>
        </Container>
      </Body>
    </Html>
  );
};

export default ApplicationNotificationEmail;


const main = {
  backgroundColor: '#f6f9fc',
  fontFamily: '-apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,"Helvetica Neue",Ubuntu,sans-serif',
};

const container = {
  backgroundColor: '#ffffff',
  margin: '0 auto',
  padding: '20px 0 48px',
  marginBottom: '64px',
  border: '1px solid #e6ebf1',
  borderRadius: '5px',
};

const heading = {
  fontSize: '24px',
  fontWeight: 'bold',
  textAlign: 'center' as const,
  margin: '30px 0',
  color: '#333',
};

const subHeading = {
  fontSize: '18px',
  fontWeight: 'bold',
  margin: '20px 0 10px',
  color: '#444',
};

const paragraph = {
  fontSize: '16px',
  lineHeight: '24px',
  textAlign: 'center' as const,
  color: '#555',
  padding: '0 20px',
};

const infoSection = {
  padding: '0 20px',
  margin: '20px 0',
  borderLeft: '4px solid #b4e2bc',
  paddingLeft: '16px'
};

const messageBox = {
  border: '1px solid #e6ebf1',
  borderRadius: '5px',
  padding: '15px',
  fontSize: '14px',
  backgroundColor: '#f8f9fa',
  whiteSpace: 'pre-wrap' as const,
};

const button = {
  backgroundColor: '#28a745',
  borderRadius: '5px',
  color: '#fff',
  fontSize: '16px',
  fontWeight: 'bold',
  textDecoration: 'none',
  textAlign: 'center' as const,
  display: 'inline-block',
  padding: '12px 24px',
};

const footer = {
  color: '#8898aa',
  fontSize: '12px',
  lineHeight: '16px',
  textAlign: 'center' as const,
  marginTop: '20px',
};

