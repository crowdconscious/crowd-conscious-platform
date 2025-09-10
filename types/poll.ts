
export interface PollTextResponse {
  id: string;
  response_text: string;
  user_id: string;
  created_at: string;
}

export interface PollOption {
  id: string;
  option_text: string;
  votes_count: number;
  poll_id: string;
}

export interface Poll {
  id: string;
  question: string;
  description?: string;
  expires_at?: string;
  is_active: boolean;
  created_at: string;
  creator_id: string;
  creator_name?: string;
  poll_type: 'multiple_choice' | 'text_response';
  is_organization_poll: boolean;
  organization_members_only: boolean;
  business_id?: string;
  options: PollOption[];
  text_responses: PollTextResponse[];
  total_votes: number;
  user_vote?: string;
}

export interface CreatePollParams {
  question: string;
  description?: string;
  expiresAt: Date;
  pollType: 'multiple_choice' | 'text_response';
  options?: string[];
  isOrganizationPoll?: boolean;
  businessId?: string;
}

export interface VoteParams {
  pollId: string;
  optionId: string;
}

export interface TextResponseParams {
  pollId: string;
  responseText: string;
}
