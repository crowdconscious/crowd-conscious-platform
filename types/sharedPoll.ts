
export interface SharedPollData {
  id: string;
  content_type: 'poll' | 'event';
  content_id: string;
  link_token: string;
  is_active: boolean;
  created_by: string;
  created_at: string;
  expires_at: string | null;
  view_count: number;
  response_count: number;
  poll: {
    id: string;
    question: string;
    description?: string;
    poll_type: 'multiple_choice' | 'text_response';
    expires_at?: string;
    is_active: boolean;
    creator_id: string;
    poll_options?: Array<{
      id: string;
      option_text: string;
      votes_count: number;
    }>;
  };
}
