
-- Create table for business categories
CREATE TABLE public.business_categories (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL UNIQUE,
  description TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create table for certifications
CREATE TABLE public.certifications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL UNIQUE,
  description TEXT,
  icon_url TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create table for business locations
CREATE TABLE public.business_locations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  owner_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE NOT NULL,
  name TEXT NOT NULL,
  description TEXT,
  category_id UUID REFERENCES public.business_categories(id),
  address TEXT,
  latitude DECIMAL(10, 8),
  longitude DECIMAL(11, 8),
  phone TEXT,
  website TEXT,
  email TEXT,
  rating DECIMAL(3, 2) DEFAULT 0 CHECK (rating >= 0 AND rating <= 5),
  status TEXT DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'rejected', 'suspended')),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create junction table for business certifications
CREATE TABLE public.business_certifications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  business_id UUID REFERENCES public.business_locations(id) ON DELETE CASCADE NOT NULL,
  certification_id UUID REFERENCES public.certifications(id) ON DELETE CASCADE NOT NULL,
  verified_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(business_id, certification_id)
);

-- Create table for business offers
CREATE TABLE public.business_offers (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  business_id UUID REFERENCES public.business_locations(id) ON DELETE CASCADE NOT NULL,
  title TEXT NOT NULL,
  description TEXT,
  discount_percentage INTEGER CHECK (discount_percentage >= 0 AND discount_percentage <= 100),
  valid_until TIMESTAMP WITH TIME ZONE,
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create table for community events
CREATE TABLE public.community_events (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  organizer_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE NOT NULL,
  business_id UUID REFERENCES public.business_locations(id) ON DELETE SET NULL,
  title TEXT NOT NULL,
  description TEXT,
  event_date TIMESTAMP WITH TIME ZONE NOT NULL,
  end_date TIMESTAMP WITH TIME ZONE,
  location TEXT,
  max_attendees INTEGER,
  current_attendees INTEGER DEFAULT 0,
  status TEXT DEFAULT 'upcoming' CHECK (status IN ('upcoming', 'ongoing', 'completed', 'cancelled')),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create table for community polls
CREATE TABLE public.community_polls (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  creator_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE NOT NULL,
  question TEXT NOT NULL,
  description TEXT,
  expires_at TIMESTAMP WITH TIME ZONE,
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create table for poll options
CREATE TABLE public.poll_options (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  poll_id UUID REFERENCES public.community_polls(id) ON DELETE CASCADE NOT NULL,
  option_text TEXT NOT NULL,
  votes_count INTEGER DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create table for user roles (for admin access)
CREATE TYPE public.user_role AS ENUM ('user', 'admin', 'moderator');

CREATE TABLE public.user_roles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE NOT NULL,
  role user_role NOT NULL DEFAULT 'user',
  assigned_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  assigned_by UUID REFERENCES public.profiles(id),
  UNIQUE(user_id, role)
);

-- Enable RLS on all tables
ALTER TABLE public.business_categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.certifications ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.business_locations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.business_certifications ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.business_offers ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.community_events ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.community_polls ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.poll_options ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_roles ENABLE ROW LEVEL SECURITY;

-- Create security definer function for role checking
CREATE OR REPLACE FUNCTION public.has_role(user_id UUID, role_name user_role)
RETURNS BOOLEAN
LANGUAGE SQL
SECURITY DEFINER
STABLE
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.user_roles 
    WHERE user_roles.user_id = $1 AND user_roles.role = $2
  );
$$;

-- RLS Policies for business_categories (public read, admin write)
CREATE POLICY "Anyone can view categories" ON public.business_categories FOR SELECT TO authenticated USING (true);
CREATE POLICY "Admins can manage categories" ON public.business_categories FOR ALL TO authenticated USING (public.has_role(auth.uid(), 'admin'));

-- RLS Policies for certifications (public read, admin write)
CREATE POLICY "Anyone can view certifications" ON public.certifications FOR SELECT TO authenticated USING (true);
CREATE POLICY "Admins can manage certifications" ON public.certifications FOR ALL TO authenticated USING (public.has_role(auth.uid(), 'admin'));

-- RLS Policies for business_locations
CREATE POLICY "Anyone can view approved businesses" ON public.business_locations FOR SELECT TO authenticated USING (status = 'approved');
CREATE POLICY "Users can manage their own businesses" ON public.business_locations FOR ALL TO authenticated USING (owner_id = auth.uid());
CREATE POLICY "Admins can manage all businesses" ON public.business_locations FOR ALL TO authenticated USING (public.has_role(auth.uid(), 'admin'));

-- RLS Policies for business_certifications
CREATE POLICY "Anyone can view business certifications" ON public.business_certifications FOR SELECT TO authenticated USING (true);
CREATE POLICY "Business owners can manage their certifications" ON public.business_certifications FOR ALL TO authenticated USING (
  EXISTS (SELECT 1 FROM public.business_locations WHERE id = business_id AND owner_id = auth.uid())
);
CREATE POLICY "Admins can manage all certifications" ON public.business_certifications FOR ALL TO authenticated USING (public.has_role(auth.uid(), 'admin'));

-- RLS Policies for business_offers
CREATE POLICY "Anyone can view active offers" ON public.business_offers FOR SELECT TO authenticated USING (is_active = true);
CREATE POLICY "Business owners can manage their offers" ON public.business_offers FOR ALL TO authenticated USING (
  EXISTS (SELECT 1 FROM public.business_locations WHERE id = business_id AND owner_id = auth.uid())
);
CREATE POLICY "Admins can manage all offers" ON public.business_offers FOR ALL TO authenticated USING (public.has_role(auth.uid(), 'admin'));

-- RLS Policies for community_events
CREATE POLICY "Anyone can view events" ON public.community_events FOR SELECT TO authenticated USING (true);
CREATE POLICY "Users can manage their own events" ON public.community_events FOR ALL TO authenticated USING (organizer_id = auth.uid());
CREATE POLICY "Admins can manage all events" ON public.community_events FOR ALL TO authenticated USING (public.has_role(auth.uid(), 'admin'));

-- RLS Policies for community_polls
CREATE POLICY "Anyone can view active polls" ON public.community_polls FOR SELECT TO authenticated USING (is_active = true);
CREATE POLICY "Users can manage their own polls" ON public.community_polls FOR ALL TO authenticated USING (creator_id = auth.uid());
CREATE POLICY "Admins can manage all polls" ON public.community_polls FOR ALL TO authenticated USING (public.has_role(auth.uid(), 'admin'));

-- RLS Policies for poll_options
CREATE POLICY "Anyone can view poll options" ON public.poll_options FOR SELECT TO authenticated USING (true);
CREATE POLICY "Poll creators can manage options" ON public.poll_options FOR ALL TO authenticated USING (
  EXISTS (SELECT 1 FROM public.community_polls WHERE id = poll_id AND creator_id = auth.uid())
);
CREATE POLICY "Admins can manage all poll options" ON public.poll_options FOR ALL TO authenticated USING (public.has_role(auth.uid(), 'admin'));

-- RLS Policies for user_roles
CREATE POLICY "Users can view their own roles" ON public.user_roles FOR SELECT TO authenticated USING (user_id = auth.uid());
CREATE POLICY "Admins can manage all roles" ON public.user_roles FOR ALL TO authenticated USING (public.has_role(auth.uid(), 'admin'));

-- Insert default categories
INSERT INTO public.business_categories (name, description) VALUES
('Food & Beverage', 'Restaurants, cafes, and food service businesses'),
('Fashion', 'Clothing, accessories, and fashion retailers'),
('Fitness & Wellness', 'Gyms, spas, and health-focused businesses'),
('Retail', 'General retail and shopping establishments'),
('Services', 'Professional and personal service providers');

-- Insert default certifications
INSERT INTO public.certifications (name, description) VALUES
('Organic Certified', 'Products and processes meet organic standards'),
('Fair Trade', 'Ensures fair wages and working conditions'),
('Zero Waste', 'Commitment to eliminating waste to landfills'),
('Sustainable Fashion', 'Environmentally responsible fashion practices'),
('Ethical Labor', 'Fair employment and worker rights practices'),
('Recycled Materials', 'Uses recycled or upcycled materials'),
('Green Building', 'Environmentally sustainable building practices'),
('Renewable Energy', 'Powered by clean, renewable energy sources'),
('Water Conservation', 'Implements water-saving technologies and practices');
