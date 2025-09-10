
import { Database } from '@/integrations/supabase/types';

export type BusinessLocation = Pick<Database['public']['Tables']['business_locations']['Row'], 'id' | 'name' | 'owner_id' | 'status'>;

export interface CertificationApplication {
  id: string;
  business_id: string | null;
  certification_id: string;
  applicant_id: string;
  status: 'pending' | 'approved' | 'rejected';
  application_message: string | null;
  admin_notes: string | null;
  reviewed_by: string | null;
  applied_at: string;
  reviewed_at: string | null;
  certificate_url: string | null;
  profile_based: boolean;
  certifications?: {
    name: string;
    description: string | null;
  };
  business_locations?: {
    name: string;
  };
}

export interface CertificationApplicationAnswer {
  question_id: string;
  selected_option_id: string;
}
