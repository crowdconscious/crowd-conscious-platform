export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

// Crowd Conscious Database Types
export type CoreValue = 'clean_air' | 'clean_water' | 'safe_cities' | 'zero_waste' | 'fair_trade'
export type UserType = 'individual' | 'brand' | 'admin'
export type MembershipType = 'open' | 'application' | 'invite_only'
export type ActionType = 'event' | 'challenge' | 'poll' | 'initiative'
export type SponsorshipStatus = 'pending' | 'approved' | 'completed' | 'rejected'
export type CertificationStatus = 'pending' | 'approved' | 'expired' | 'revoked'

export interface Database {
  public: {
    Tables: {
      users: {
        Row: {
          id: string
          auth_user_id: string
          email: string
          user_type: UserType
          first_name: string | null
          last_name: string | null
          company_name: string | null
          phone: string | null
          bio: string | null
          avatar_url: string | null
          website_url: string | null
          location_address: string | null
          location_coordinates: unknown | null // PostGIS geography
          is_active: boolean
          email_verified: boolean
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          auth_user_id: string
          email: string
          user_type?: UserType
          first_name?: string | null
          last_name?: string | null
          company_name?: string | null
          phone?: string | null
          bio?: string | null
          avatar_url?: string | null
          website_url?: string | null
          location_address?: string | null
          location_coordinates?: unknown | null
          is_active?: boolean
          email_verified?: boolean
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          auth_user_id?: string
          email?: string
          user_type?: UserType
          first_name?: string | null
          last_name?: string | null
          company_name?: string | null
          phone?: string | null
          bio?: string | null
          avatar_url?: string | null
          website_url?: string | null
          location_address?: string | null
          location_coordinates?: unknown | null
          is_active?: boolean
          email_verified?: boolean
          created_at?: string
          updated_at?: string
        }
      }
      communities: {
        Row: {
          id: string
          name: string
          description: string | null
          creator_id: string
          core_values: CoreValue[]
          membership_type: MembershipType
          location_address: string | null
          location_coordinates: unknown | null
          member_count: number
          max_members: number | null
          cover_image_url: string | null
          website_url: string | null
          social_links: Json
          rules: string | null
          is_active: boolean
          is_verified: boolean
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          name: string
          description?: string | null
          creator_id: string
          core_values: CoreValue[]
          membership_type?: MembershipType
          location_address?: string | null
          location_coordinates?: unknown | null
          member_count?: number
          max_members?: number | null
          cover_image_url?: string | null
          website_url?: string | null
          social_links?: Json
          rules?: string | null
          is_active?: boolean
          is_verified?: boolean
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          name?: string
          description?: string | null
          creator_id?: string
          core_values?: CoreValue[]
          membership_type?: MembershipType
          location_address?: string | null
          location_coordinates?: unknown | null
          member_count?: number
          max_members?: number | null
          cover_image_url?: string | null
          website_url?: string | null
          social_links?: Json
          rules?: string | null
          is_active?: boolean
          is_verified?: boolean
          created_at?: string
          updated_at?: string
        }
      }
      community_stakeholders: {
        Row: {
          id: string
          community_id: string
          user_id: string
          role: string
          voting_power: number
          join_date: string
          application_message: string | null
          application_status: string
          is_active: boolean
          created_at: string
        }
        Insert: {
          id?: string
          community_id: string
          user_id: string
          role?: string
          voting_power?: number
          join_date?: string
          application_message?: string | null
          application_status?: string
          is_active?: boolean
          created_at?: string
        }
        Update: {
          id?: string
          community_id?: string
          user_id?: string
          role?: string
          voting_power?: number
          join_date?: string
          application_message?: string | null
          application_status?: string
          is_active?: boolean
          created_at?: string
        }
      }
      community_needs: {
        Row: {
          id: string
          community_id: string
          created_by_user_id: string
          title: string
          description: string
          category: string | null
          required_amount: number | null
          currency: string
          priority_level: number
          core_values_alignment: CoreValue[]
          deadline_date: string | null
          location_address: string | null
          location_coordinates: unknown | null
          images: Json
          documents: Json
          total_raised: number
          is_fulfilled: boolean
          is_active: boolean
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          community_id: string
          created_by_user_id: string
          title: string
          description: string
          category?: string | null
          required_amount?: number | null
          currency?: string
          priority_level?: number
          core_values_alignment: CoreValue[]
          deadline_date?: string | null
          location_address?: string | null
          location_coordinates?: unknown | null
          images?: Json
          documents?: Json
          total_raised?: number
          is_fulfilled?: boolean
          is_active?: boolean
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          community_id?: string
          created_by_user_id?: string
          title?: string
          description?: string
          category?: string | null
          required_amount?: number | null
          currency?: string
          priority_level?: number
          core_values_alignment?: CoreValue[]
          deadline_date?: string | null
          location_address?: string | null
          location_coordinates?: unknown | null
          images?: Json
          documents?: Json
          total_raised?: number
          is_fulfilled?: boolean
          is_active?: boolean
          created_at?: string
          updated_at?: string
        }
      }
      actions: {
        Row: {
          id: string
          community_id: string
          created_by_user_id: string
          action_type: ActionType
          title: string
          description: string | null
          content: Json
          start_date: string | null
          end_date: string | null
          location_address: string | null
          location_coordinates: unknown | null
          max_participants: number | null
          current_participants: number
          required_core_values: CoreValue[] | null
          images: Json
          external_links: Json
          voting_options: Json
          is_featured: boolean
          is_active: boolean
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          community_id: string
          created_by_user_id: string
          action_type: ActionType
          title: string
          description?: string | null
          content?: Json
          start_date?: string | null
          end_date?: string | null
          location_address?: string | null
          location_coordinates?: unknown | null
          max_participants?: number | null
          current_participants?: number
          required_core_values?: CoreValue[] | null
          images?: Json
          external_links?: Json
          voting_options?: Json
          is_featured?: boolean
          is_active?: boolean
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          community_id?: string
          created_by_user_id?: string
          action_type?: ActionType
          title?: string
          description?: string | null
          content?: Json
          start_date?: string | null
          end_date?: string | null
          location_address?: string | null
          location_coordinates?: unknown | null
          max_participants?: number | null
          current_participants?: number
          required_core_values?: CoreValue[] | null
          images?: Json
          external_links?: Json
          voting_options?: Json
          is_featured?: boolean
          is_active?: boolean
          created_at?: string
          updated_at?: string
        }
      }
      brand_sponsorships: {
        Row: {
          id: string
          brand_user_id: string
          community_need_id: string
          sponsored_amount: number
          platform_commission: number
          net_amount: number
          currency: string
          sponsorship_status: SponsorshipStatus
          message_from_brand: string | null
          brand_logo_url: string | null
          brand_website_url: string | null
          payment_method: string | null
          payment_reference: string | null
          community_validation_votes: number
          community_validation_required: number
          validation_deadline: string | null
          sponsorship_date: string
          completion_date: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          brand_user_id: string
          community_need_id: string
          sponsored_amount: number
          platform_commission?: number
          net_amount?: number
          currency?: string
          sponsorship_status?: SponsorshipStatus
          message_from_brand?: string | null
          brand_logo_url?: string | null
          brand_website_url?: string | null
          payment_method?: string | null
          payment_reference?: string | null
          community_validation_votes?: number
          community_validation_required?: number
          validation_deadline?: string | null
          sponsorship_date?: string
          completion_date?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          brand_user_id?: string
          community_need_id?: string
          sponsored_amount?: number
          platform_commission?: number
          net_amount?: number
          currency?: string
          sponsorship_status?: SponsorshipStatus
          message_from_brand?: string | null
          brand_logo_url?: string | null
          brand_website_url?: string | null
          payment_method?: string | null
          payment_reference?: string | null
          community_validation_votes?: number
          community_validation_required?: number
          validation_deadline?: string | null
          sponsorship_date?: string
          completion_date?: string | null
          created_at?: string
          updated_at?: string
        }
      }
      brand_certifications: {
        Row: {
          id: string
          brand_user_id: string
          certification_name: string
          core_values_certified: CoreValue[]
          total_sponsorship_amount: number
          total_communities_supported: number
          certification_status: CertificationStatus
          certification_score: number | null
          certification_date: string | null
          expiry_date: string | null
          last_review_date: string | null
          certification_document_url: string | null
          badge_url: string | null
          is_featured_on_map: boolean
          map_display_priority: number
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          brand_user_id: string
          certification_name: string
          core_values_certified: CoreValue[]
          total_sponsorship_amount?: number
          total_communities_supported?: number
          certification_status?: CertificationStatus
          certification_score?: number | null
          certification_date?: string | null
          expiry_date?: string | null
          last_review_date?: string | null
          certification_document_url?: string | null
          badge_url?: string | null
          is_featured_on_map?: boolean
          map_display_priority?: number
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          brand_user_id?: string
          certification_name?: string
          core_values_certified?: CoreValue[]
          total_sponsorship_amount?: number
          total_communities_supported?: number
          certification_status?: CertificationStatus
          certification_score?: number | null
          certification_date?: string | null
          expiry_date?: string | null
          last_review_date?: string | null
          certification_document_url?: string | null
          badge_url?: string | null
          is_featured_on_map?: boolean
          map_display_priority?: number
          created_at?: string
          updated_at?: string
        }
      }
      platform_analytics: {
        Row: {
          id: string
          metric_type: string
          metric_value: number | null
          metric_data: Json
          related_entity_type: string | null
          related_entity_id: string | null
          recorded_date: string
          created_at: string
        }
        Insert: {
          id?: string
          metric_type: string
          metric_value?: number | null
          metric_data?: Json
          related_entity_type?: string | null
          related_entity_id?: string | null
          recorded_date?: string
          created_at?: string
        }
        Update: {
          id?: string
          metric_type?: string
          metric_value?: number | null
          metric_data?: Json
          related_entity_type?: string | null
          related_entity_id?: string | null
          recorded_date?: string
          created_at?: string
        }
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      create_community: {
        Args: {
          p_name: string
          p_description: string
          p_core_values: CoreValue[]
          p_membership_type?: MembershipType
          p_location_address?: string
          p_max_members?: number
        }
        Returns: string
      }
      get_user_communities: {
        Args: {
          user_uuid: string
        }
        Returns: {
          community_id: string
          community_name: string
          role: string
          join_date: string
        }[]
      }
      calculate_brand_score: {
        Args: {
          brand_uuid: string
        }
        Returns: number
      }
    }
    Enums: {
      user_type: UserType
      core_value: CoreValue
      membership_type: MembershipType
      action_type: ActionType
      sponsorship_status: SponsorshipStatus
      certification_status: CertificationStatus
    }
  }
}
