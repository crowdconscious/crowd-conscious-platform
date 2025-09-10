
import { Section, Heading, Text, Link } from 'npm:@react-email/components@0.0.22';
import * as React from 'npm:react@18.3.1';
import { emailStyles } from '../styles.ts';

export const CTASection = () => (
  <Section style={emailStyles.ctaSection}>
    <Heading style={emailStyles.h2}>Keep Growing! 🌱</Heading>
    <Text style={emailStyles.text}>
      Thank you for being part of Crowd Conscious. Your participation helps create a more sustainable future for everyone.
    </Text>
    
    <Link
      href="https://app.crowdconscious.app/"
      style={emailStyles.button}
    >
      Visit Community Hub
    </Link>
  </Section>
);
