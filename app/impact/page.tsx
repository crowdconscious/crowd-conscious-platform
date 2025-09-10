import { redirect } from 'next/navigation';

export default function ImpactPage() {
  // Redirect to the more comprehensive actions page
  redirect('/actions');
}
