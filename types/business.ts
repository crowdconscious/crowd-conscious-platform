
export interface BusinessLocation {
  id: string;
  name: string;
  description: string;
  address: string;
  phone: string;
  website: string;
  email: string;
  rating: number;
  latitude: number;
  longitude: number;
  owner_id: string;
  status: string;
  logo_url?: string;
  business_categories: {
    name: string;
  };
  business_certifications: {
    certifications: {
      name: string;
    };
  }[];
  business_offers: {
    title: string;
    description: string;
  }[];
}
