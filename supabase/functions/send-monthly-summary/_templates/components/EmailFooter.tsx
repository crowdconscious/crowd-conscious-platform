
import { Text, Link, Hr } from 'npm:@react-email/components@0.0.22';
import * as React from 'npm:react@18.3.1';
import { emailStyles } from '../styles.ts';

export const EmailFooter = () => (
  <>
    <Hr style={emailStyles.divider} />
    
    <Text style={emailStyles.footer}>
      <Link
        href="https://96577012-e3eb-47cf-a3c9-fa0879b350f6.lovableproject.com"
        style={emailStyles.footerLink}
      >
        Crowd Conscious
      </Link>
      <br />
      Building a sustainable future together.
    </Text>
  </>
);
