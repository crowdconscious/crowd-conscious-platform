export interface BrandLocation {
  id: string;
  name: string;
  phone?: string;
  email?: string;
  website?: string;
  address?: string;
  description?: string;
  logo_url?: string;
  brand_certifications?: any[];
  [key: string]: any; // Allow additional properties
}

export interface Brand {
  id: string;
  name: string;
  [key: string]: any; // Allow additional properties
}