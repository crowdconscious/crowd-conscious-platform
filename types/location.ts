
export interface LocationData {
  name: string;
  description: string;
  streetNumber: string;
  streetName: string;
  city: string;
  postalCode: string;
  phone: string;
  website: string;
  email: string;
}

export interface LocationSubmissionData {
  owner_id: string;
  name: string;
  description: string;
  address: string;
  phone: string;
  website: string;
  email: string;
  latitude: number | null;
  longitude: number | null;
  status: 'approved' | 'pending';
  logo_url: string;
}
