
export type UserTier = 'free' | 'pro' | 'premium';

export interface TierFeature {
  id: string;
  tier: UserTier;
  feature_name: string;
  feature_limit: number | null;
  is_enabled: boolean;
  created_at: string;
}

export interface UserTierInfo {
  id: string;
  user_id: string;
  tier: UserTier;
  started_at: string;
  expires_at: string | null;
  is_active: boolean;
  created_at: string;
}

export interface UsageInfo {
  id: string;
  user_id: string;
  feature_name: string;
  usage_count: number;
  period_start: string;
  period_end: string;
  created_at: string;
  updated_at: string;
}

export interface TierLimits {
  polls_per_month: number | null;
  events_per_month: number | null;
  business_locations: number | null;
  team_members: number | null;
  certification_applications: number | null;
  shareable_links: number | null;
  analytics_access: boolean;
  priority_support: boolean;
}
