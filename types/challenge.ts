
export interface Challenge {
  id: string;
  title: string;
  description?: string;
  start_date: string;
  end_date: string;
  max_participants?: number;
  current_participants: number;
  organizer_id: string;
  organizer_name?: string;
  certification_id?: string;
  certification_name?: string;
  status: string;
  user_participating?: boolean;
  flyer_image_url?: string;
  external_link?: string;
}

export interface CreateChallengeParams {
  title: string;
  description?: string;
  startDate: Date;
  endDate: Date;
  maxParticipants?: number;
  certificationId?: string;
  flyerImageUrl?: string | null;
  externalLink?: string;
}
