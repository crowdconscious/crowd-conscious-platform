
export interface Event {
  id: string;
  title: string;
  description?: string;
  event_date: string;
  end_date?: string;
  location?: string;
  max_attendees?: number;
  current_attendees: number;
  organizer_id: string;
  organizer_name?: string;
  certification_name?: string;
  status: string;
  user_attending?: boolean;
  flyer_image_url?: string;
  external_link?: string;
}

export interface CreateEventParams {
  title: string;
  description?: string;
  eventDate: Date;
  endDate?: Date;
  location?: string;
  maxAttendees?: number;
  certificationId?: string;
  flyerImageUrl?: string | null;
  externalLink?: string;
  businessId?: string;
}


export interface UpdateEventParams extends CreateEventParams {
  id: string;
}
