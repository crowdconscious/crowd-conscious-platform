
import { Heading, Text } from 'npm:@react-email/components@0.0.22';
import * as React from 'npm:react@18.3.1';
import { emailStyles } from '../styles.ts';

interface EmailHeaderProps {
  userName: string;
  month: string;
  year: string;
}

export const EmailHeader = ({ userName, month, year }: EmailHeaderProps) => (
  <>
    <Heading style={emailStyles.h1}>Your {month} {year} Summary 🌱</Heading>
    
    <Text style={emailStyles.greeting}>
      Hi {userName},
    </Text>
    
    <Text style={emailStyles.text}>
      Here's a summary of your activities and impact in Crowd Conscious during {month} {year}.
    </Text>
  </>
);
