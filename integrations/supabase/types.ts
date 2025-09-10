export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: "12.2.3 (519615d)"
  }
  public: {
    Tables: {
      action_validations: {
        Row: {
          action_id: string
          comment: string | null
          id: string
          validated_at: string | null
          validator_id: string
          vote: string
        }
        Insert: {
          action_id: string
          comment?: string | null
          id?: string
          validated_at?: string | null
          validator_id: string
          vote: string
        }
        Update: {
          action_id?: string
          comment?: string | null
          id?: string
          validated_at?: string | null
          validator_id?: string
          vote?: string
        }
        Relationships: [
          {
            foreignKeyName: "action_validations_action_id_fkey"
            columns: ["action_id"]
            isOneToOne: false
            referencedRelation: "actions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "action_validations_validator_id_fkey"
            columns: ["validator_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      actions: {
        Row: {
          community_id: string
          created_at: string | null
          created_by: string
          current_validations: number | null
          description: string | null
          end_date: string | null
          id: string
          impact_metrics: Json | null
          location: string | null
          need_id: string | null
          required_validations: number | null
          start_date: string | null
          status: string | null
          title: string
          type: string
        }
        Insert: {
          community_id: string
          created_at?: string | null
          created_by: string
          current_validations?: number | null
          description?: string | null
          end_date?: string | null
          id?: string
          impact_metrics?: Json | null
          location?: string | null
          need_id?: string | null
          required_validations?: number | null
          start_date?: string | null
          status?: string | null
          title: string
          type: string
        }
        Update: {
          community_id?: string
          created_at?: string | null
          created_by?: string
          current_validations?: number | null
          description?: string | null
          end_date?: string | null
          id?: string
          impact_metrics?: Json | null
          location?: string | null
          need_id?: string | null
          required_validations?: number | null
          start_date?: string | null
          status?: string | null
          title?: string
          type?: string
        }
        Relationships: [
          {
            foreignKeyName: "actions_community_id_fkey"
            columns: ["community_id"]
            isOneToOne: false
            referencedRelation: "communities"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "actions_community_id_fkey"
            columns: ["community_id"]
            isOneToOne: false
            referencedRelation: "community_stats"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "actions_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "actions_need_id_fkey"
            columns: ["need_id"]
            isOneToOne: false
            referencedRelation: "community_needs"
            referencedColumns: ["id"]
          },
        ]
      }
      activity_interactions: {
        Row: {
          activity_id: string
          activity_type: string
          comment_text: string | null
          created_at: string
          id: string
          interaction_type: string
          user_id: string
        }
        Insert: {
          activity_id: string
          activity_type: string
          comment_text?: string | null
          created_at?: string
          id?: string
          interaction_type: string
          user_id: string
        }
        Update: {
          activity_id?: string
          activity_type?: string
          comment_text?: string | null
          created_at?: string
          id?: string
          interaction_type?: string
          user_id?: string
        }
        Relationships: []
      }
      anonymous_challenge_participants: {
        Row: {
          challenge_id: string
          commitment_message: string | null
          created_at: string
          email: string
          id: string
          ip_address: string | null
          link_token: string
          name: string
          user_agent: string | null
        }
        Insert: {
          challenge_id: string
          commitment_message?: string | null
          created_at?: string
          email: string
          id?: string
          ip_address?: string | null
          link_token: string
          name: string
          user_agent?: string | null
        }
        Update: {
          challenge_id?: string
          commitment_message?: string | null
          created_at?: string
          email?: string
          id?: string
          ip_address?: string | null
          link_token?: string
          name?: string
          user_agent?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "anonymous_challenge_participants_challenge_id_fkey"
            columns: ["challenge_id"]
            isOneToOne: false
            referencedRelation: "community_challenges"
            referencedColumns: ["id"]
          },
        ]
      }
      anonymous_event_registrations: {
        Row: {
          created_at: string
          email: string
          event_id: string
          id: string
          ip_address: string | null
          link_token: string
          name: string
          phone: string | null
          user_agent: string | null
        }
        Insert: {
          created_at?: string
          email: string
          event_id: string
          id?: string
          ip_address?: string | null
          link_token: string
          name: string
          phone?: string | null
          user_agent?: string | null
        }
        Update: {
          created_at?: string
          email?: string
          event_id?: string
          id?: string
          ip_address?: string | null
          link_token?: string
          name?: string
          phone?: string | null
          user_agent?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "anonymous_event_registrations_event_id_fkey"
            columns: ["event_id"]
            isOneToOne: false
            referencedRelation: "community_events"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "anonymous_event_registrations_event_id_fkey"
            columns: ["event_id"]
            isOneToOne: false
            referencedRelation: "mv_event_engagement"
            referencedColumns: ["event_id"]
          },
        ]
      }
      anonymous_poll_responses: {
        Row: {
          created_at: string
          id: string
          ip_address: string | null
          link_token: string
          option_id: string | null
          poll_id: string
          response_text: string | null
          user_agent: string | null
        }
        Insert: {
          created_at?: string
          id?: string
          ip_address?: string | null
          link_token: string
          option_id?: string | null
          poll_id: string
          response_text?: string | null
          user_agent?: string | null
        }
        Update: {
          created_at?: string
          id?: string
          ip_address?: string | null
          link_token?: string
          option_id?: string | null
          poll_id?: string
          response_text?: string | null
          user_agent?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "anonymous_poll_responses_option_id_fkey"
            columns: ["option_id"]
            isOneToOne: false
            referencedRelation: "mv_poll_option_counts"
            referencedColumns: ["option_id"]
          },
          {
            foreignKeyName: "anonymous_poll_responses_option_id_fkey"
            columns: ["option_id"]
            isOneToOne: false
            referencedRelation: "poll_options"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "anonymous_poll_responses_poll_id_fkey"
            columns: ["poll_id"]
            isOneToOne: false
            referencedRelation: "community_polls"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "anonymous_poll_responses_poll_id_fkey"
            columns: ["poll_id"]
            isOneToOne: false
            referencedRelation: "mv_poll_text_counts"
            referencedColumns: ["poll_id"]
          },
        ]
      }
      audit_logs: {
        Row: {
          action: string
          created_at: string | null
          details: Json | null
          id: string
          ip_address: string | null
          resource_id: string | null
          resource_type: string
          user_agent: string | null
          user_id: string | null
        }
        Insert: {
          action: string
          created_at?: string | null
          details?: Json | null
          id?: string
          ip_address?: string | null
          resource_id?: string | null
          resource_type: string
          user_agent?: string | null
          user_id?: string | null
        }
        Update: {
          action?: string
          created_at?: string | null
          details?: Json | null
          id?: string
          ip_address?: string | null
          resource_id?: string | null
          resource_type?: string
          user_agent?: string | null
          user_id?: string | null
        }
        Relationships: []
      }
      brand_certifications: {
        Row: {
          brand_id: string
          certification_data: Json | null
          certification_type: string
          community_id: string | null
          created_at: string
          earned_date: string
          id: string
          is_active: boolean
          need_id: string | null
        }
        Insert: {
          brand_id: string
          certification_data?: Json | null
          certification_type: string
          community_id?: string | null
          created_at?: string
          earned_date?: string
          id?: string
          is_active?: boolean
          need_id?: string | null
        }
        Update: {
          brand_id?: string
          certification_data?: Json | null
          certification_type?: string
          community_id?: string | null
          created_at?: string
          earned_date?: string
          id?: string
          is_active?: boolean
          need_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "brand_certifications_brand_id_fkey"
            columns: ["brand_id"]
            isOneToOne: false
            referencedRelation: "brands"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "brand_certifications_community_id_fkey"
            columns: ["community_id"]
            isOneToOne: false
            referencedRelation: "communities"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "brand_certifications_community_id_fkey"
            columns: ["community_id"]
            isOneToOne: false
            referencedRelation: "community_stats"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "brand_certifications_need_id_fkey"
            columns: ["need_id"]
            isOneToOne: false
            referencedRelation: "community_needs"
            referencedColumns: ["id"]
          },
        ]
      }
      brand_partnerships: {
        Row: {
          brand_name: string
          commission_rate: number
          community_id: string
          community_share: number
          created_at: string
          id: string
          partnership_type: string
          payment_date: string | null
          payment_status: string
          platform_commission: number
          revenue_amount: number
          updated_at: string
        }
        Insert: {
          brand_name: string
          commission_rate?: number
          community_id: string
          community_share: number
          created_at?: string
          id?: string
          partnership_type?: string
          payment_date?: string | null
          payment_status?: string
          platform_commission: number
          revenue_amount: number
          updated_at?: string
        }
        Update: {
          brand_name?: string
          commission_rate?: number
          community_id?: string
          community_share?: number
          created_at?: string
          id?: string
          partnership_type?: string
          payment_date?: string | null
          payment_status?: string
          platform_commission?: number
          revenue_amount?: number
          updated_at?: string
        }
        Relationships: []
      }
      brand_sponsorships: {
        Row: {
          amount: number
          brand_id: string
          commission: number | null
          community_id: string
          community_receives: number
          created_at: string | null
          id: string
          need_id: string
          platform_fee: number
          status: string | null
          stripe_payment_intent_id: string | null
          stripe_session_id: string | null
        }
        Insert: {
          amount: number
          brand_id: string
          commission?: number | null
          community_id: string
          community_receives?: number
          created_at?: string | null
          id?: string
          need_id: string
          platform_fee?: number
          status?: string | null
          stripe_payment_intent_id?: string | null
          stripe_session_id?: string | null
        }
        Update: {
          amount?: number
          brand_id?: string
          commission?: number | null
          community_id?: string
          community_receives?: number
          created_at?: string | null
          id?: string
          need_id?: string
          platform_fee?: number
          status?: string | null
          stripe_payment_intent_id?: string | null
          stripe_session_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "brand_sponsorships_brand_id_fkey"
            columns: ["brand_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "brand_sponsorships_community_id_fkey"
            columns: ["community_id"]
            isOneToOne: false
            referencedRelation: "communities"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "brand_sponsorships_community_id_fkey"
            columns: ["community_id"]
            isOneToOne: false
            referencedRelation: "community_stats"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "brand_sponsorships_need_id_fkey"
            columns: ["need_id"]
            isOneToOne: false
            referencedRelation: "community_needs"
            referencedColumns: ["id"]
          },
        ]
      }
      brands: {
        Row: {
          address: string | null
          brand_description: string | null
          brand_name: string
          certification_count: number
          created_at: string | null
          id: string
          is_conscious_verified: boolean
          latitude: number | null
          logo_url: string | null
          longitude: number | null
          updated_at: string | null
          user_id: string
          verification_date: string | null
          website: string | null
        }
        Insert: {
          address?: string | null
          brand_description?: string | null
          brand_name: string
          certification_count?: number
          created_at?: string | null
          id?: string
          is_conscious_verified?: boolean
          latitude?: number | null
          logo_url?: string | null
          longitude?: number | null
          updated_at?: string | null
          user_id: string
          verification_date?: string | null
          website?: string | null
        }
        Update: {
          address?: string | null
          brand_description?: string | null
          brand_name?: string
          certification_count?: number
          created_at?: string | null
          id?: string
          is_conscious_verified?: boolean
          latitude?: number | null
          logo_url?: string | null
          longitude?: number | null
          updated_at?: string | null
          user_id?: string
          verification_date?: string | null
          website?: string | null
        }
        Relationships: []
      }
      business_categories: {
        Row: {
          created_at: string | null
          description: string | null
          id: string
          name: string
        }
        Insert: {
          created_at?: string | null
          description?: string | null
          id?: string
          name: string
        }
        Update: {
          created_at?: string | null
          description?: string | null
          id?: string
          name?: string
        }
        Relationships: []
      }
      business_certifications: {
        Row: {
          business_id: string
          certificate_url: string | null
          certification_id: string
          id: string
          profile_based: boolean | null
          profile_id: string | null
          verified_at: string | null
        }
        Insert: {
          business_id: string
          certificate_url?: string | null
          certification_id: string
          id?: string
          profile_based?: boolean | null
          profile_id?: string | null
          verified_at?: string | null
        }
        Update: {
          business_id?: string
          certificate_url?: string | null
          certification_id?: string
          id?: string
          profile_based?: boolean | null
          profile_id?: string | null
          verified_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "business_certifications_business_id_fkey"
            columns: ["business_id"]
            isOneToOne: false
            referencedRelation: "business_analytics"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "business_certifications_business_id_fkey"
            columns: ["business_id"]
            isOneToOne: false
            referencedRelation: "business_locations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "business_certifications_certification_id_fkey"
            columns: ["certification_id"]
            isOneToOne: false
            referencedRelation: "certifications"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "business_certifications_profile_id_fkey"
            columns: ["profile_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      business_invitations: {
        Row: {
          accepted_at: string | null
          accepted_by: string | null
          business_id: string
          created_at: string
          email: string
          expires_at: string
          id: string
          inviter_id: string
          role: Database["public"]["Enums"]["business_member_role"]
          status: Database["public"]["Enums"]["business_invite_status"]
          token: string
        }
        Insert: {
          accepted_at?: string | null
          accepted_by?: string | null
          business_id: string
          created_at?: string
          email: string
          expires_at?: string
          id?: string
          inviter_id: string
          role?: Database["public"]["Enums"]["business_member_role"]
          status?: Database["public"]["Enums"]["business_invite_status"]
          token?: string
        }
        Update: {
          accepted_at?: string | null
          accepted_by?: string | null
          business_id?: string
          created_at?: string
          email?: string
          expires_at?: string
          id?: string
          inviter_id?: string
          role?: Database["public"]["Enums"]["business_member_role"]
          status?: Database["public"]["Enums"]["business_invite_status"]
          token?: string
        }
        Relationships: [
          {
            foreignKeyName: "business_invitations_business_id_fkey"
            columns: ["business_id"]
            isOneToOne: false
            referencedRelation: "business_analytics"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "business_invitations_business_id_fkey"
            columns: ["business_id"]
            isOneToOne: false
            referencedRelation: "business_locations"
            referencedColumns: ["id"]
          },
        ]
      }
      business_locations: {
        Row: {
          address: string | null
          category_id: string | null
          created_at: string | null
          description: string | null
          email: string | null
          id: string
          latitude: number | null
          logo_url: string | null
          longitude: number | null
          name: string
          owner_id: string
          phone: string | null
          rating: number | null
          status: string | null
          updated_at: string | null
          website: string | null
        }
        Insert: {
          address?: string | null
          category_id?: string | null
          created_at?: string | null
          description?: string | null
          email?: string | null
          id?: string
          latitude?: number | null
          logo_url?: string | null
          longitude?: number | null
          name: string
          owner_id: string
          phone?: string | null
          rating?: number | null
          status?: string | null
          updated_at?: string | null
          website?: string | null
        }
        Update: {
          address?: string | null
          category_id?: string | null
          created_at?: string | null
          description?: string | null
          email?: string | null
          id?: string
          latitude?: number | null
          logo_url?: string | null
          longitude?: number | null
          name?: string
          owner_id?: string
          phone?: string | null
          rating?: number | null
          status?: string | null
          updated_at?: string | null
          website?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "business_locations_category_id_fkey"
            columns: ["category_id"]
            isOneToOne: false
            referencedRelation: "business_categories"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "business_locations_owner_id_fkey"
            columns: ["owner_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      business_members: {
        Row: {
          business_id: string
          can_apply_for_certifications: boolean
          can_create_polls: boolean
          can_post_as_org: boolean
          created_at: string
          id: string
          role: Database["public"]["Enums"]["business_member_role"]
          status: Database["public"]["Enums"]["business_member_status"]
          updated_at: string
          user_id: string
        }
        Insert: {
          business_id: string
          can_apply_for_certifications?: boolean
          can_create_polls?: boolean
          can_post_as_org?: boolean
          created_at?: string
          id?: string
          role?: Database["public"]["Enums"]["business_member_role"]
          status?: Database["public"]["Enums"]["business_member_status"]
          updated_at?: string
          user_id: string
        }
        Update: {
          business_id?: string
          can_apply_for_certifications?: boolean
          can_create_polls?: boolean
          can_post_as_org?: boolean
          created_at?: string
          id?: string
          role?: Database["public"]["Enums"]["business_member_role"]
          status?: Database["public"]["Enums"]["business_member_status"]
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "business_members_business_id_fkey"
            columns: ["business_id"]
            isOneToOne: false
            referencedRelation: "business_analytics"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "business_members_business_id_fkey"
            columns: ["business_id"]
            isOneToOne: false
            referencedRelation: "business_locations"
            referencedColumns: ["id"]
          },
        ]
      }
      business_offers: {
        Row: {
          business_id: string
          created_at: string | null
          description: string | null
          discount_percentage: number | null
          id: string
          is_active: boolean | null
          title: string
          valid_until: string | null
        }
        Insert: {
          business_id: string
          created_at?: string | null
          description?: string | null
          discount_percentage?: number | null
          id?: string
          is_active?: boolean | null
          title: string
          valid_until?: string | null
        }
        Update: {
          business_id?: string
          created_at?: string | null
          description?: string | null
          discount_percentage?: number | null
          id?: string
          is_active?: boolean | null
          title?: string
          valid_until?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "business_offers_business_id_fkey"
            columns: ["business_id"]
            isOneToOne: false
            referencedRelation: "business_analytics"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "business_offers_business_id_fkey"
            columns: ["business_id"]
            isOneToOne: false
            referencedRelation: "business_locations"
            referencedColumns: ["id"]
          },
        ]
      }
      certification_application_answers: {
        Row: {
          application_id: string
          created_at: string
          id: string
          question_id: string
          selected_option_id: string
        }
        Insert: {
          application_id: string
          created_at?: string
          id?: string
          question_id: string
          selected_option_id: string
        }
        Update: {
          application_id?: string
          created_at?: string
          id?: string
          question_id?: string
          selected_option_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "certification_application_answers_application_id_fkey"
            columns: ["application_id"]
            isOneToOne: false
            referencedRelation: "certification_applications"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "certification_application_answers_question_id_fkey"
            columns: ["question_id"]
            isOneToOne: false
            referencedRelation: "certification_questions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "certification_application_answers_selected_option_id_fkey"
            columns: ["selected_option_id"]
            isOneToOne: false
            referencedRelation: "certification_question_options"
            referencedColumns: ["id"]
          },
        ]
      }
      certification_applications: {
        Row: {
          admin_notes: string | null
          applicant_id: string
          application_message: string | null
          applied_at: string
          business_id: string | null
          certificate_url: string | null
          certification_id: string
          id: string
          profile_based: boolean | null
          reviewed_at: string | null
          reviewed_by: string | null
          score: number | null
          status: string
        }
        Insert: {
          admin_notes?: string | null
          applicant_id: string
          application_message?: string | null
          applied_at?: string
          business_id?: string | null
          certificate_url?: string | null
          certification_id: string
          id?: string
          profile_based?: boolean | null
          reviewed_at?: string | null
          reviewed_by?: string | null
          score?: number | null
          status?: string
        }
        Update: {
          admin_notes?: string | null
          applicant_id?: string
          application_message?: string | null
          applied_at?: string
          business_id?: string | null
          certificate_url?: string | null
          certification_id?: string
          id?: string
          profile_based?: boolean | null
          reviewed_at?: string | null
          reviewed_by?: string | null
          score?: number | null
          status?: string
        }
        Relationships: [
          {
            foreignKeyName: "certification_applications_applicant_id_fkey"
            columns: ["applicant_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "certification_applications_business_id_fkey"
            columns: ["business_id"]
            isOneToOne: false
            referencedRelation: "business_analytics"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "certification_applications_business_id_fkey"
            columns: ["business_id"]
            isOneToOne: false
            referencedRelation: "business_locations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "certification_applications_certification_id_fkey"
            columns: ["certification_id"]
            isOneToOne: false
            referencedRelation: "certifications"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "certification_applications_reviewed_by_fkey"
            columns: ["reviewed_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      certification_challenges: {
        Row: {
          application_id: string
          business_id: string
          certification_id: string
          created_at: string
          end_date: string
          id: string
          interaction_count: number
          required_interactions: number
          start_date: string
          status: Database["public"]["Enums"]["certification_challenge_status"]
          updated_at: string
        }
        Insert: {
          application_id: string
          business_id: string
          certification_id: string
          created_at?: string
          end_date: string
          id?: string
          interaction_count?: number
          required_interactions?: number
          start_date: string
          status?: Database["public"]["Enums"]["certification_challenge_status"]
          updated_at?: string
        }
        Update: {
          application_id?: string
          business_id?: string
          certification_id?: string
          created_at?: string
          end_date?: string
          id?: string
          interaction_count?: number
          required_interactions?: number
          start_date?: string
          status?: Database["public"]["Enums"]["certification_challenge_status"]
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "certification_challenges_application_id_fkey"
            columns: ["application_id"]
            isOneToOne: true
            referencedRelation: "certification_applications"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "certification_challenges_business_id_fkey"
            columns: ["business_id"]
            isOneToOne: false
            referencedRelation: "business_analytics"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "certification_challenges_business_id_fkey"
            columns: ["business_id"]
            isOneToOne: false
            referencedRelation: "business_locations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "certification_challenges_certification_id_fkey"
            columns: ["certification_id"]
            isOneToOne: false
            referencedRelation: "certifications"
            referencedColumns: ["id"]
          },
        ]
      }
      certification_collaboration_requests: {
        Row: {
          certification_id: string
          created_at: string
          decided_at: string | null
          decided_by: string | null
          id: string
          requester_id: string
          status: Database["public"]["Enums"]["collaboration_request_status"]
        }
        Insert: {
          certification_id: string
          created_at?: string
          decided_at?: string | null
          decided_by?: string | null
          id?: string
          requester_id: string
          status?: Database["public"]["Enums"]["collaboration_request_status"]
        }
        Update: {
          certification_id?: string
          created_at?: string
          decided_at?: string | null
          decided_by?: string | null
          id?: string
          requester_id?: string
          status?: Database["public"]["Enums"]["collaboration_request_status"]
        }
        Relationships: [
          {
            foreignKeyName: "certification_collaboration_requests_certification_id_fkey"
            columns: ["certification_id"]
            isOneToOne: false
            referencedRelation: "certifications"
            referencedColumns: ["id"]
          },
        ]
      }
      certification_collaborators: {
        Row: {
          certification_id: string
          created_at: string
          id: string
          invited_by: string
          user_id: string
        }
        Insert: {
          certification_id: string
          created_at?: string
          id?: string
          invited_by: string
          user_id: string
        }
        Update: {
          certification_id?: string
          created_at?: string
          id?: string
          invited_by?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "certification_collaborators_certification_id_fkey"
            columns: ["certification_id"]
            isOneToOne: false
            referencedRelation: "certifications"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "certification_collaborators_invited_by_fkey"
            columns: ["invited_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "certification_collaborators_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      certification_invite_links: {
        Row: {
          certification_id: string
          created_at: string
          created_by: string
          id: string
          is_active: boolean
          token: string
        }
        Insert: {
          certification_id: string
          created_at?: string
          created_by: string
          id?: string
          is_active?: boolean
          token?: string
        }
        Update: {
          certification_id?: string
          created_at?: string
          created_by?: string
          id?: string
          is_active?: boolean
          token?: string
        }
        Relationships: [
          {
            foreignKeyName: "certification_invite_links_certification_id_fkey"
            columns: ["certification_id"]
            isOneToOne: false
            referencedRelation: "certifications"
            referencedColumns: ["id"]
          },
        ]
      }
      certification_media: {
        Row: {
          certification_id: string
          created_at: string
          id: string
          media_type: Database["public"]["Enums"]["cert_media_type"]
          metadata: Json
          metric_key: Database["public"]["Enums"]["manifest_metric"] | null
          path: string
          storage_bucket: string
          uploaded_by: string | null
          url: string
        }
        Insert: {
          certification_id: string
          created_at?: string
          id?: string
          media_type: Database["public"]["Enums"]["cert_media_type"]
          metadata?: Json
          metric_key?: Database["public"]["Enums"]["manifest_metric"] | null
          path: string
          storage_bucket: string
          uploaded_by?: string | null
          url: string
        }
        Update: {
          certification_id?: string
          created_at?: string
          id?: string
          media_type?: Database["public"]["Enums"]["cert_media_type"]
          metadata?: Json
          metric_key?: Database["public"]["Enums"]["manifest_metric"] | null
          path?: string
          storage_bucket?: string
          uploaded_by?: string | null
          url?: string
        }
        Relationships: [
          {
            foreignKeyName: "certification_media_certification_id_fkey"
            columns: ["certification_id"]
            isOneToOne: false
            referencedRelation: "certifications"
            referencedColumns: ["id"]
          },
        ]
      }
      certification_metric_progress: {
        Row: {
          certification_id: string
          created_at: string
          created_by: string | null
          id: string
          metric_key: Database["public"]["Enums"]["manifest_metric"]
          percent: number
          source: string
        }
        Insert: {
          certification_id: string
          created_at?: string
          created_by?: string | null
          id?: string
          metric_key: Database["public"]["Enums"]["manifest_metric"]
          percent: number
          source?: string
        }
        Update: {
          certification_id?: string
          created_at?: string
          created_by?: string | null
          id?: string
          metric_key?: Database["public"]["Enums"]["manifest_metric"]
          percent?: number
          source?: string
        }
        Relationships: [
          {
            foreignKeyName: "certification_metric_progress_certification_id_fkey"
            columns: ["certification_id"]
            isOneToOne: false
            referencedRelation: "certifications"
            referencedColumns: ["id"]
          },
        ]
      }
      certification_metrics: {
        Row: {
          certification_id: string
          created_at: string
          id: string
          metric_key: Database["public"]["Enums"]["manifest_metric"]
          progress_percent: number
          updated_at: string
        }
        Insert: {
          certification_id: string
          created_at?: string
          id?: string
          metric_key: Database["public"]["Enums"]["manifest_metric"]
          progress_percent?: number
          updated_at?: string
        }
        Update: {
          certification_id?: string
          created_at?: string
          id?: string
          metric_key?: Database["public"]["Enums"]["manifest_metric"]
          progress_percent?: number
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "certification_metrics_certification_id_fkey"
            columns: ["certification_id"]
            isOneToOne: false
            referencedRelation: "certifications"
            referencedColumns: ["id"]
          },
        ]
      }
      certification_ownerships: {
        Row: {
          certification_id: string
          created_at: string
          id: string
          owner_type: string
          share_percent: number
          user_id: string | null
        }
        Insert: {
          certification_id: string
          created_at?: string
          id?: string
          owner_type: string
          share_percent?: number
          user_id?: string | null
        }
        Update: {
          certification_id?: string
          created_at?: string
          id?: string
          owner_type?: string
          share_percent?: number
          user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "certification_ownerships_certification_id_fkey"
            columns: ["certification_id"]
            isOneToOne: false
            referencedRelation: "certifications"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "certification_ownerships_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      certification_purchases: {
        Row: {
          amount: number
          buyer_id: string
          certification_id: string
          created_at: string
          currency: string
          id: string
          status: string
          stripe_session_id: string | null
        }
        Insert: {
          amount: number
          buyer_id: string
          certification_id: string
          created_at?: string
          currency?: string
          id?: string
          status?: string
          stripe_session_id?: string | null
        }
        Update: {
          amount?: number
          buyer_id?: string
          certification_id?: string
          created_at?: string
          currency?: string
          id?: string
          status?: string
          stripe_session_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "certification_purchases_buyer_id_fkey"
            columns: ["buyer_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "certification_purchases_certification_id_fkey"
            columns: ["certification_id"]
            isOneToOne: false
            referencedRelation: "certifications"
            referencedColumns: ["id"]
          },
        ]
      }
      certification_question_options: {
        Row: {
          created_at: string
          id: string
          option_order: number
          option_text: string
          question_id: string
          value: number | null
        }
        Insert: {
          created_at?: string
          id?: string
          option_order: number
          option_text: string
          question_id: string
          value?: number | null
        }
        Update: {
          created_at?: string
          id?: string
          option_order?: number
          option_text?: string
          question_id?: string
          value?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "certification_question_options_question_id_fkey"
            columns: ["question_id"]
            isOneToOne: false
            referencedRelation: "certification_questions"
            referencedColumns: ["id"]
          },
        ]
      }
      certification_questionnaires: {
        Row: {
          certification_id: string
          created_at: string
          id: string
          title: string
          updated_at: string
        }
        Insert: {
          certification_id: string
          created_at?: string
          id?: string
          title: string
          updated_at?: string
        }
        Update: {
          certification_id?: string
          created_at?: string
          id?: string
          title?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "certification_questionnaires_certification_id_fkey"
            columns: ["certification_id"]
            isOneToOne: true
            referencedRelation: "certifications"
            referencedColumns: ["id"]
          },
        ]
      }
      certification_questions: {
        Row: {
          created_at: string
          id: string
          question_order: number
          question_text: string
          questionnaire_id: string
          weight: number
        }
        Insert: {
          created_at?: string
          id?: string
          question_order: number
          question_text: string
          questionnaire_id: string
          weight?: number
        }
        Update: {
          created_at?: string
          id?: string
          question_order?: number
          question_text?: string
          questionnaire_id?: string
          weight?: number
        }
        Relationships: [
          {
            foreignKeyName: "certification_questions_questionnaire_id_fkey"
            columns: ["questionnaire_id"]
            isOneToOne: false
            referencedRelation: "certification_questionnaires"
            referencedColumns: ["id"]
          },
        ]
      }
      certification_versions: {
        Row: {
          certification_id: string
          edited_at: string
          editor_id: string | null
          entity: string
          entity_id: string | null
          id: string
          snapshot: Json
          summary: string | null
        }
        Insert: {
          certification_id: string
          edited_at?: string
          editor_id?: string | null
          entity?: string
          entity_id?: string | null
          id?: string
          snapshot: Json
          summary?: string | null
        }
        Update: {
          certification_id?: string
          edited_at?: string
          editor_id?: string | null
          entity?: string
          entity_id?: string | null
          id?: string
          snapshot?: Json
          summary?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "certification_versions_certification_id_fkey"
            columns: ["certification_id"]
            isOneToOne: false
            referencedRelation: "certifications"
            referencedColumns: ["id"]
          },
        ]
      }
      certifications: {
        Row: {
          access_type: Database["public"]["Enums"]["community_access_type"]
          auto_approve_members: boolean | null
          badge_url: string | null
          community_guidelines: string | null
          created_at: string | null
          created_by: string | null
          description: string | null
          icon_url: string | null
          id: string
          is_published: boolean
          location_required: boolean | null
          name: string
        }
        Insert: {
          access_type?: Database["public"]["Enums"]["community_access_type"]
          auto_approve_members?: boolean | null
          badge_url?: string | null
          community_guidelines?: string | null
          created_at?: string | null
          created_by?: string | null
          description?: string | null
          icon_url?: string | null
          id?: string
          is_published?: boolean
          location_required?: boolean | null
          name: string
        }
        Update: {
          access_type?: Database["public"]["Enums"]["community_access_type"]
          auto_approve_members?: boolean | null
          badge_url?: string | null
          community_guidelines?: string | null
          created_at?: string | null
          created_by?: string | null
          description?: string | null
          icon_url?: string | null
          id?: string
          is_published?: boolean
          location_required?: boolean | null
          name?: string
        }
        Relationships: []
      }
      challenge_participants: {
        Row: {
          challenge_id: string
          id: string
          joined_at: string | null
          user_id: string
        }
        Insert: {
          challenge_id: string
          id?: string
          joined_at?: string | null
          user_id: string
        }
        Update: {
          challenge_id?: string
          id?: string
          joined_at?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "challenge_participants_challenge_id_fkey"
            columns: ["challenge_id"]
            isOneToOne: false
            referencedRelation: "community_challenges"
            referencedColumns: ["id"]
          },
        ]
      }
      comments: {
        Row: {
          comment_text: string
          content_id: string
          content_type: string
          created_at: string
          id: string
          updated_at: string
          user_id: string
        }
        Insert: {
          comment_text: string
          content_id: string
          content_type: string
          created_at?: string
          id?: string
          updated_at?: string
          user_id: string
        }
        Update: {
          comment_text?: string
          content_id?: string
          content_type?: string
          created_at?: string
          id?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      communities: {
        Row: {
          core_values: string[] | null
          created_at: string | null
          creator_id: string
          description: string | null
          id: string
          image_url: string | null
          invitation_rules: Json | null
          is_active: boolean | null
          member_count: number | null
          name: string
          treasury_amount: number | null
        }
        Insert: {
          core_values?: string[] | null
          created_at?: string | null
          creator_id: string
          description?: string | null
          id?: string
          image_url?: string | null
          invitation_rules?: Json | null
          is_active?: boolean | null
          member_count?: number | null
          name: string
          treasury_amount?: number | null
        }
        Update: {
          core_values?: string[] | null
          created_at?: string | null
          creator_id?: string
          description?: string | null
          id?: string
          image_url?: string | null
          invitation_rules?: Json | null
          is_active?: boolean | null
          member_count?: number | null
          name?: string
          treasury_amount?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "communities_creator_id_fkey"
            columns: ["creator_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      community_action_polls: {
        Row: {
          action_id: string
          closes_at: string | null
          id: string
          options: Json
          total_votes: number | null
        }
        Insert: {
          action_id: string
          closes_at?: string | null
          id?: string
          options: Json
          total_votes?: number | null
        }
        Update: {
          action_id?: string
          closes_at?: string | null
          id?: string
          options?: Json
          total_votes?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "community_action_polls_action_id_fkey"
            columns: ["action_id"]
            isOneToOne: false
            referencedRelation: "actions"
            referencedColumns: ["id"]
          },
        ]
      }
      community_applications: {
        Row: {
          community_id: string
          id: string
          questionnaire_responses: Json | null
          reviewed_at: string | null
          reviewed_by: string | null
          score: number | null
          status: string | null
          submitted_at: string | null
          user_id: string
        }
        Insert: {
          community_id: string
          id?: string
          questionnaire_responses?: Json | null
          reviewed_at?: string | null
          reviewed_by?: string | null
          score?: number | null
          status?: string | null
          submitted_at?: string | null
          user_id: string
        }
        Update: {
          community_id?: string
          id?: string
          questionnaire_responses?: Json | null
          reviewed_at?: string | null
          reviewed_by?: string | null
          score?: number | null
          status?: string | null
          submitted_at?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "community_applications_community_id_fkey"
            columns: ["community_id"]
            isOneToOne: false
            referencedRelation: "communities"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "community_applications_community_id_fkey"
            columns: ["community_id"]
            isOneToOne: false
            referencedRelation: "community_stats"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "community_applications_reviewed_by_fkey"
            columns: ["reviewed_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "community_applications_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      community_brand_certifications: {
        Row: {
          brand_id: string
          certification_level: string | null
          community_id: string
          expires_at: string | null
          id: string
          impact_report: Json | null
          issued_at: string | null
          sponsorship_id: string
        }
        Insert: {
          brand_id: string
          certification_level?: string | null
          community_id: string
          expires_at?: string | null
          id?: string
          impact_report?: Json | null
          issued_at?: string | null
          sponsorship_id: string
        }
        Update: {
          brand_id?: string
          certification_level?: string | null
          community_id?: string
          expires_at?: string | null
          id?: string
          impact_report?: Json | null
          issued_at?: string | null
          sponsorship_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "community_brand_certifications_brand_id_fkey"
            columns: ["brand_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "community_brand_certifications_community_id_fkey"
            columns: ["community_id"]
            isOneToOne: false
            referencedRelation: "communities"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "community_brand_certifications_community_id_fkey"
            columns: ["community_id"]
            isOneToOne: false
            referencedRelation: "community_stats"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "community_brand_certifications_sponsorship_id_fkey"
            columns: ["sponsorship_id"]
            isOneToOne: false
            referencedRelation: "brand_sponsorships"
            referencedColumns: ["id"]
          },
        ]
      }
      community_challenges: {
        Row: {
          certification_id: string | null
          created_at: string | null
          current_participants: number | null
          description: string | null
          end_date: string
          external_link: string | null
          flyer_image_url: string | null
          id: string
          max_participants: number | null
          organizer_id: string
          start_date: string
          status: string | null
          title: string
          updated_at: string | null
        }
        Insert: {
          certification_id?: string | null
          created_at?: string | null
          current_participants?: number | null
          description?: string | null
          end_date: string
          external_link?: string | null
          flyer_image_url?: string | null
          id?: string
          max_participants?: number | null
          organizer_id: string
          start_date: string
          status?: string | null
          title: string
          updated_at?: string | null
        }
        Update: {
          certification_id?: string | null
          created_at?: string | null
          current_participants?: number | null
          description?: string | null
          end_date?: string
          external_link?: string | null
          flyer_image_url?: string | null
          id?: string
          max_participants?: number | null
          organizer_id?: string
          start_date?: string
          status?: string | null
          title?: string
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "community_challenges_certification_id_fkey"
            columns: ["certification_id"]
            isOneToOne: false
            referencedRelation: "certifications"
            referencedColumns: ["id"]
          },
        ]
      }
      community_events: {
        Row: {
          business_id: string | null
          certification_id: string | null
          created_at: string | null
          current_attendees: number | null
          description: string | null
          end_date: string | null
          event_date: string
          external_link: string | null
          flyer_image_url: string | null
          id: string
          location: string | null
          max_attendees: number | null
          organizer_id: string
          status: string | null
          title: string
        }
        Insert: {
          business_id?: string | null
          certification_id?: string | null
          created_at?: string | null
          current_attendees?: number | null
          description?: string | null
          end_date?: string | null
          event_date: string
          external_link?: string | null
          flyer_image_url?: string | null
          id?: string
          location?: string | null
          max_attendees?: number | null
          organizer_id: string
          status?: string | null
          title: string
        }
        Update: {
          business_id?: string | null
          certification_id?: string | null
          created_at?: string | null
          current_attendees?: number | null
          description?: string | null
          end_date?: string | null
          event_date?: string
          external_link?: string | null
          flyer_image_url?: string | null
          id?: string
          location?: string | null
          max_attendees?: number | null
          organizer_id?: string
          status?: string | null
          title?: string
        }
        Relationships: [
          {
            foreignKeyName: "community_events_business_id_fkey"
            columns: ["business_id"]
            isOneToOne: false
            referencedRelation: "business_analytics"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "community_events_business_id_fkey"
            columns: ["business_id"]
            isOneToOne: false
            referencedRelation: "business_locations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "community_events_certification_id_fkey"
            columns: ["certification_id"]
            isOneToOne: false
            referencedRelation: "certifications"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "community_events_organizer_id_fkey"
            columns: ["organizer_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      community_members: {
        Row: {
          community_id: string
          created_at: string
          id: string
          is_active: boolean
          joined_at: string
          reputation_score: number
          role: Database["public"]["Enums"]["community_member_role"]
          updated_at: string
          user_id: string
          voting_power: number
        }
        Insert: {
          community_id: string
          created_at?: string
          id?: string
          is_active?: boolean
          joined_at?: string
          reputation_score?: number
          role?: Database["public"]["Enums"]["community_member_role"]
          updated_at?: string
          user_id: string
          voting_power?: number
        }
        Update: {
          community_id?: string
          created_at?: string
          id?: string
          is_active?: boolean
          joined_at?: string
          reputation_score?: number
          role?: Database["public"]["Enums"]["community_member_role"]
          updated_at?: string
          user_id?: string
          voting_power?: number
        }
        Relationships: [
          {
            foreignKeyName: "community_members_community_id_fkey"
            columns: ["community_id"]
            isOneToOne: false
            referencedRelation: "certifications"
            referencedColumns: ["id"]
          },
        ]
      }
      community_membership_applications: {
        Row: {
          applicant_id: string
          application_data: Json | null
          commitment_level: string | null
          community_id: string
          created_at: string
          guidelines_accepted: boolean
          id: string
          location: string | null
          motivation: string
          review_notes: string | null
          reviewed_at: string | null
          reviewed_by: string | null
          skills_experience: string | null
          status: Database["public"]["Enums"]["application_status"]
          updated_at: string
        }
        Insert: {
          applicant_id: string
          application_data?: Json | null
          commitment_level?: string | null
          community_id: string
          created_at?: string
          guidelines_accepted?: boolean
          id?: string
          location?: string | null
          motivation: string
          review_notes?: string | null
          reviewed_at?: string | null
          reviewed_by?: string | null
          skills_experience?: string | null
          status?: Database["public"]["Enums"]["application_status"]
          updated_at?: string
        }
        Update: {
          applicant_id?: string
          application_data?: Json | null
          commitment_level?: string | null
          community_id?: string
          created_at?: string
          guidelines_accepted?: boolean
          id?: string
          location?: string | null
          motivation?: string
          review_notes?: string | null
          reviewed_at?: string | null
          reviewed_by?: string | null
          skills_experience?: string | null
          status?: Database["public"]["Enums"]["application_status"]
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "community_membership_applications_community_id_fkey"
            columns: ["community_id"]
            isOneToOne: false
            referencedRelation: "certifications"
            referencedColumns: ["id"]
          },
        ]
      }
      community_needs: {
        Row: {
          community_id: string
          created_at: string | null
          created_by: string
          current_funding: number | null
          description: string | null
          funding_goal: number | null
          id: string
          impact_metrics: Json | null
          status: string | null
          title: string
        }
        Insert: {
          community_id: string
          created_at?: string | null
          created_by: string
          current_funding?: number | null
          description?: string | null
          funding_goal?: number | null
          id?: string
          impact_metrics?: Json | null
          status?: string | null
          title: string
        }
        Update: {
          community_id?: string
          created_at?: string | null
          created_by?: string
          current_funding?: number | null
          description?: string | null
          funding_goal?: number | null
          id?: string
          impact_metrics?: Json | null
          status?: string | null
          title?: string
        }
        Relationships: [
          {
            foreignKeyName: "community_needs_community_id_fkey"
            columns: ["community_id"]
            isOneToOne: false
            referencedRelation: "communities"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "community_needs_community_id_fkey"
            columns: ["community_id"]
            isOneToOne: false
            referencedRelation: "community_stats"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "community_needs_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      community_poll_votes: {
        Row: {
          created_at: string | null
          id: string
          option_id: string
          poll_id: string
          user_id: string
        }
        Insert: {
          created_at?: string | null
          id?: string
          option_id: string
          poll_id: string
          user_id: string
        }
        Update: {
          created_at?: string | null
          id?: string
          option_id?: string
          poll_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "community_poll_votes_poll_id_fkey"
            columns: ["poll_id"]
            isOneToOne: false
            referencedRelation: "community_action_polls"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "community_poll_votes_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      community_polls: {
        Row: {
          business_id: string | null
          created_at: string | null
          creator_id: string
          description: string | null
          expires_at: string | null
          external_link: string | null
          id: string
          is_active: boolean | null
          is_organization_poll: boolean
          organization_members_only: boolean
          poll_type: string | null
          question: string
        }
        Insert: {
          business_id?: string | null
          created_at?: string | null
          creator_id: string
          description?: string | null
          expires_at?: string | null
          external_link?: string | null
          id?: string
          is_active?: boolean | null
          is_organization_poll?: boolean
          organization_members_only?: boolean
          poll_type?: string | null
          question: string
        }
        Update: {
          business_id?: string | null
          created_at?: string | null
          creator_id?: string
          description?: string | null
          expires_at?: string | null
          external_link?: string | null
          id?: string
          is_active?: boolean | null
          is_organization_poll?: boolean
          organization_members_only?: boolean
          poll_type?: string | null
          question?: string
        }
        Relationships: [
          {
            foreignKeyName: "community_polls_business_id_fkey"
            columns: ["business_id"]
            isOneToOne: false
            referencedRelation: "business_analytics"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "community_polls_business_id_fkey"
            columns: ["business_id"]
            isOneToOne: false
            referencedRelation: "business_locations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "community_polls_creator_id_fkey"
            columns: ["creator_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      community_posts: {
        Row: {
          content: string
          created_at: string
          external_link: string | null
          id: string
          likes_count: number
          parent_post_id: string | null
          post_type: string
          replies_count: number
          shares_count: number
          updated_at: string
          user_id: string
        }
        Insert: {
          content: string
          created_at?: string
          external_link?: string | null
          id?: string
          likes_count?: number
          parent_post_id?: string | null
          post_type?: string
          replies_count?: number
          shares_count?: number
          updated_at?: string
          user_id: string
        }
        Update: {
          content?: string
          created_at?: string
          external_link?: string | null
          id?: string
          likes_count?: number
          parent_post_id?: string | null
          post_type?: string
          replies_count?: number
          shares_count?: number
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "community_posts_parent_post_id_fkey"
            columns: ["parent_post_id"]
            isOneToOne: false
            referencedRelation: "community_posts"
            referencedColumns: ["id"]
          },
        ]
      }
      community_questionnaires: {
        Row: {
          community_id: string
          created_at: string | null
          id: string
          passing_score: number | null
          questions: Json
        }
        Insert: {
          community_id: string
          created_at?: string | null
          id?: string
          passing_score?: number | null
          questions: Json
        }
        Update: {
          community_id?: string
          created_at?: string | null
          id?: string
          passing_score?: number | null
          questions?: Json
        }
        Relationships: [
          {
            foreignKeyName: "community_questionnaires_community_id_fkey"
            columns: ["community_id"]
            isOneToOne: false
            referencedRelation: "communities"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "community_questionnaires_community_id_fkey"
            columns: ["community_id"]
            isOneToOne: false
            referencedRelation: "community_stats"
            referencedColumns: ["id"]
          },
        ]
      }
      community_reward_pools: {
        Row: {
          available_amount: number
          community_id: string
          created_at: string
          distributed_amount: number
          id: string
          last_distribution_at: string | null
          pending_amount: number
          total_pool_amount: number
          updated_at: string
        }
        Insert: {
          available_amount?: number
          community_id: string
          created_at?: string
          distributed_amount?: number
          id?: string
          last_distribution_at?: string | null
          pending_amount?: number
          total_pool_amount?: number
          updated_at?: string
        }
        Update: {
          available_amount?: number
          community_id?: string
          created_at?: string
          distributed_amount?: number
          id?: string
          last_distribution_at?: string | null
          pending_amount?: number
          total_pool_amount?: number
          updated_at?: string
        }
        Relationships: []
      }
      community_stakeholders: {
        Row: {
          community_id: string
          contributions_count: number | null
          id: string
          joined_at: string | null
          role: string
          user_id: string
          voting_power: number | null
        }
        Insert: {
          community_id: string
          contributions_count?: number | null
          id?: string
          joined_at?: string | null
          role: string
          user_id: string
          voting_power?: number | null
        }
        Update: {
          community_id?: string
          contributions_count?: number | null
          id?: string
          joined_at?: string | null
          role?: string
          user_id?: string
          voting_power?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "community_stakeholders_community_id_fkey"
            columns: ["community_id"]
            isOneToOne: false
            referencedRelation: "communities"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "community_stakeholders_community_id_fkey"
            columns: ["community_id"]
            isOneToOne: false
            referencedRelation: "community_stats"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "community_stakeholders_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      decision_logs: {
        Row: {
          certification_id: string
          created_at: string
          created_by: string
          decided_at: string
          decision: string | null
          id: string
          status: Database["public"]["Enums"]["decision_status"]
          summary: string | null
          title: string
          updated_at: string
        }
        Insert: {
          certification_id: string
          created_at?: string
          created_by: string
          decided_at?: string
          decision?: string | null
          id?: string
          status?: Database["public"]["Enums"]["decision_status"]
          summary?: string | null
          title: string
          updated_at?: string
        }
        Update: {
          certification_id?: string
          created_at?: string
          created_by?: string
          decided_at?: string
          decision?: string | null
          id?: string
          status?: Database["public"]["Enums"]["decision_status"]
          summary?: string | null
          title?: string
          updated_at?: string
        }
        Relationships: []
      }
      error_logs: {
        Row: {
          error_info: Json | null
          error_message: string
          error_stack: string | null
          id: string
          resolved: boolean | null
          severity: string | null
          timestamp: string | null
          url: string | null
          user_agent: string | null
          user_id: string | null
        }
        Insert: {
          error_info?: Json | null
          error_message: string
          error_stack?: string | null
          id?: string
          resolved?: boolean | null
          severity?: string | null
          timestamp?: string | null
          url?: string | null
          user_agent?: string | null
          user_id?: string | null
        }
        Update: {
          error_info?: Json | null
          error_message?: string
          error_stack?: string | null
          id?: string
          resolved?: boolean | null
          severity?: string | null
          timestamp?: string | null
          url?: string | null
          user_agent?: string | null
          user_id?: string | null
        }
        Relationships: []
      }
      event_attendees: {
        Row: {
          event_id: string
          id: string
          joined_at: string
          user_id: string
        }
        Insert: {
          event_id: string
          id?: string
          joined_at?: string
          user_id: string
        }
        Update: {
          event_id?: string
          id?: string
          joined_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "event_attendees_event_id_fkey"
            columns: ["event_id"]
            isOneToOne: false
            referencedRelation: "community_events"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "event_attendees_event_id_fkey"
            columns: ["event_id"]
            isOneToOne: false
            referencedRelation: "mv_event_engagement"
            referencedColumns: ["event_id"]
          },
        ]
      }
      manifest_metrics: {
        Row: {
          description: string
          key: Database["public"]["Enums"]["manifest_metric"]
          label: string
        }
        Insert: {
          description: string
          key: Database["public"]["Enums"]["manifest_metric"]
          label: string
        }
        Update: {
          description?: string
          key?: Database["public"]["Enums"]["manifest_metric"]
          label?: string
        }
        Relationships: []
      }
      member_activities: {
        Row: {
          activity_description: string | null
          activity_type: string
          community_id: string
          created_at: string
          id: string
          is_processed: boolean
          points_earned: number
          reward_amount: number
          user_id: string
        }
        Insert: {
          activity_description?: string | null
          activity_type: string
          community_id: string
          created_at?: string
          id?: string
          is_processed?: boolean
          points_earned?: number
          reward_amount?: number
          user_id: string
        }
        Update: {
          activity_description?: string | null
          activity_type?: string
          community_id?: string
          created_at?: string
          id?: string
          is_processed?: boolean
          points_earned?: number
          reward_amount?: number
          user_id?: string
        }
        Relationships: []
      }
      member_payout_accounts: {
        Row: {
          account_details: Json | null
          account_status: string
          created_at: string
          id: string
          minimum_payout_threshold: number
          payout_method: string
          stripe_connect_account_id: string | null
          updated_at: string
          user_id: string
        }
        Insert: {
          account_details?: Json | null
          account_status?: string
          created_at?: string
          id?: string
          minimum_payout_threshold?: number
          payout_method?: string
          stripe_connect_account_id?: string | null
          updated_at?: string
          user_id: string
        }
        Update: {
          account_details?: Json | null
          account_status?: string
          created_at?: string
          id?: string
          minimum_payout_threshold?: number
          payout_method?: string
          stripe_connect_account_id?: string | null
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      member_rewards: {
        Row: {
          available_balance: number
          community_id: string
          created_at: string
          id: string
          last_activity_at: string | null
          lifetime_payouts: number
          pending_balance: number
          total_earned: number
          updated_at: string
          user_id: string
        }
        Insert: {
          available_balance?: number
          community_id: string
          created_at?: string
          id?: string
          last_activity_at?: string | null
          lifetime_payouts?: number
          pending_balance?: number
          total_earned?: number
          updated_at?: string
          user_id: string
        }
        Update: {
          available_balance?: number
          community_id?: string
          created_at?: string
          id?: string
          last_activity_at?: string | null
          lifetime_payouts?: number
          pending_balance?: number
          total_earned?: number
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      notification_preferences: {
        Row: {
          community_updates: boolean | null
          created_at: string | null
          email_enabled: boolean | null
          push_enabled: boolean | null
          sponsorship_updates: boolean | null
          updated_at: string | null
          user_id: string
          validation_requests: boolean | null
        }
        Insert: {
          community_updates?: boolean | null
          created_at?: string | null
          email_enabled?: boolean | null
          push_enabled?: boolean | null
          sponsorship_updates?: boolean | null
          updated_at?: string | null
          user_id: string
          validation_requests?: boolean | null
        }
        Update: {
          community_updates?: boolean | null
          created_at?: string | null
          email_enabled?: boolean | null
          push_enabled?: boolean | null
          sponsorship_updates?: boolean | null
          updated_at?: string | null
          user_id?: string
          validation_requests?: boolean | null
        }
        Relationships: []
      }
      notifications: {
        Row: {
          created_at: string | null
          data: Json | null
          id: string
          message: string | null
          read: boolean | null
          title: string
          type: string
          user_id: string
        }
        Insert: {
          created_at?: string | null
          data?: Json | null
          id?: string
          message?: string | null
          read?: boolean | null
          title: string
          type: string
          user_id: string
        }
        Update: {
          created_at?: string | null
          data?: Json | null
          id?: string
          message?: string | null
          read?: boolean | null
          title?: string
          type?: string
          user_id?: string
        }
        Relationships: []
      }
      platform_admins: {
        Row: {
          added_at: string | null
          id: string
          permissions: string[] | null
          user_id: string
        }
        Insert: {
          added_at?: string | null
          id?: string
          permissions?: string[] | null
          user_id: string
        }
        Update: {
          added_at?: string | null
          id?: string
          permissions?: string[] | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "platform_admins_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      poll_options: {
        Row: {
          created_at: string | null
          id: string
          option_text: string
          poll_id: string
          votes_count: number | null
        }
        Insert: {
          created_at?: string | null
          id?: string
          option_text: string
          poll_id: string
          votes_count?: number | null
        }
        Update: {
          created_at?: string | null
          id?: string
          option_text?: string
          poll_id?: string
          votes_count?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "poll_options_poll_id_fkey"
            columns: ["poll_id"]
            isOneToOne: false
            referencedRelation: "community_polls"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "poll_options_poll_id_fkey"
            columns: ["poll_id"]
            isOneToOne: false
            referencedRelation: "mv_poll_text_counts"
            referencedColumns: ["poll_id"]
          },
        ]
      }
      poll_text_responses: {
        Row: {
          created_at: string
          id: string
          poll_id: string
          response_text: string
          user_id: string
        }
        Insert: {
          created_at?: string
          id?: string
          poll_id: string
          response_text: string
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          poll_id?: string
          response_text?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "poll_text_responses_poll_id_fkey"
            columns: ["poll_id"]
            isOneToOne: false
            referencedRelation: "community_polls"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "poll_text_responses_poll_id_fkey"
            columns: ["poll_id"]
            isOneToOne: false
            referencedRelation: "mv_poll_text_counts"
            referencedColumns: ["poll_id"]
          },
        ]
      }
      poll_votes: {
        Row: {
          created_at: string | null
          id: string
          option_id: string
          poll_id: string
          user_id: string
        }
        Insert: {
          created_at?: string | null
          id?: string
          option_id: string
          poll_id: string
          user_id: string
        }
        Update: {
          created_at?: string | null
          id?: string
          option_id?: string
          poll_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "poll_votes_option_id_fkey"
            columns: ["option_id"]
            isOneToOne: false
            referencedRelation: "mv_poll_option_counts"
            referencedColumns: ["option_id"]
          },
          {
            foreignKeyName: "poll_votes_option_id_fkey"
            columns: ["option_id"]
            isOneToOne: false
            referencedRelation: "poll_options"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "poll_votes_poll_id_fkey"
            columns: ["poll_id"]
            isOneToOne: false
            referencedRelation: "community_polls"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "poll_votes_poll_id_fkey"
            columns: ["poll_id"]
            isOneToOne: false
            referencedRelation: "mv_poll_text_counts"
            referencedColumns: ["poll_id"]
          },
          {
            foreignKeyName: "poll_votes_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      post_interactions: {
        Row: {
          created_at: string
          id: string
          interaction_type: string
          post_id: string
          user_id: string
        }
        Insert: {
          created_at?: string
          id?: string
          interaction_type: string
          post_id: string
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          interaction_type?: string
          post_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "post_interactions_post_id_fkey"
            columns: ["post_id"]
            isOneToOne: false
            referencedRelation: "community_posts"
            referencedColumns: ["id"]
          },
        ]
      }
      profiles: {
        Row: {
          address: string | null
          avatar_url: string | null
          brand_address: string | null
          brand_description: string | null
          brand_location: unknown | null
          brand_name: string | null
          brand_website: string | null
          business_description: string | null
          business_name: string | null
          business_type: string | null
          city: string | null
          created_at: string | null
          deleted_at: string | null
          email: string | null
          full_name: string | null
          id: string
          interests: string[] | null
          is_conscious_verified: boolean | null
          phone_number: string | null
          postal_code: string | null
          updated_at: string | null
          user_type: string | null
        }
        Insert: {
          address?: string | null
          avatar_url?: string | null
          brand_address?: string | null
          brand_description?: string | null
          brand_location?: unknown | null
          brand_name?: string | null
          brand_website?: string | null
          business_description?: string | null
          business_name?: string | null
          business_type?: string | null
          city?: string | null
          created_at?: string | null
          deleted_at?: string | null
          email?: string | null
          full_name?: string | null
          id: string
          interests?: string[] | null
          is_conscious_verified?: boolean | null
          phone_number?: string | null
          postal_code?: string | null
          updated_at?: string | null
          user_type?: string | null
        }
        Update: {
          address?: string | null
          avatar_url?: string | null
          brand_address?: string | null
          brand_description?: string | null
          brand_location?: unknown | null
          brand_name?: string | null
          brand_website?: string | null
          business_description?: string | null
          business_name?: string | null
          business_type?: string | null
          city?: string | null
          created_at?: string | null
          deleted_at?: string | null
          email?: string | null
          full_name?: string | null
          id?: string
          interests?: string[] | null
          is_conscious_verified?: boolean | null
          phone_number?: string | null
          postal_code?: string | null
          updated_at?: string | null
          user_type?: string | null
        }
        Relationships: []
      }
      reward_transactions: {
        Row: {
          amount: number
          community_id: string
          created_at: string
          description: string | null
          id: string
          metadata: Json | null
          processed_at: string | null
          status: string
          stripe_transfer_id: string | null
          transaction_type: string
          user_id: string
        }
        Insert: {
          amount: number
          community_id: string
          created_at?: string
          description?: string | null
          id?: string
          metadata?: Json | null
          processed_at?: string | null
          status?: string
          stripe_transfer_id?: string | null
          transaction_type: string
          user_id: string
        }
        Update: {
          amount?: number
          community_id?: string
          created_at?: string
          description?: string | null
          id?: string
          metadata?: Json | null
          processed_at?: string | null
          status?: string
          stripe_transfer_id?: string | null
          transaction_type?: string
          user_id?: string
        }
        Relationships: []
      }
      roadmap_items: {
        Row: {
          certification_id: string
          created_at: string
          created_by: string
          description: string | null
          id: string
          order_index: number
          priority: Database["public"]["Enums"]["roadmap_priority"]
          status: Database["public"]["Enums"]["roadmap_status"]
          target_date: string | null
          title: string
          updated_at: string
        }
        Insert: {
          certification_id: string
          created_at?: string
          created_by: string
          description?: string | null
          id?: string
          order_index?: number
          priority?: Database["public"]["Enums"]["roadmap_priority"]
          status?: Database["public"]["Enums"]["roadmap_status"]
          target_date?: string | null
          title: string
          updated_at?: string
        }
        Update: {
          certification_id?: string
          created_at?: string
          created_by?: string
          description?: string | null
          id?: string
          order_index?: number
          priority?: Database["public"]["Enums"]["roadmap_priority"]
          status?: Database["public"]["Enums"]["roadmap_status"]
          target_date?: string | null
          title?: string
          updated_at?: string
        }
        Relationships: []
      }
      shareable_links: {
        Row: {
          content_id: string
          content_type: string
          created_at: string
          created_by: string
          expires_at: string | null
          id: string
          is_active: boolean
          link_token: string
          response_count: number
          view_count: number
        }
        Insert: {
          content_id: string
          content_type: string
          created_at?: string
          created_by: string
          expires_at?: string | null
          id?: string
          is_active?: boolean
          link_token: string
          response_count?: number
          view_count?: number
        }
        Update: {
          content_id?: string
          content_type?: string
          created_at?: string
          created_by?: string
          expires_at?: string | null
          id?: string
          is_active?: boolean
          link_token?: string
          response_count?: number
          view_count?: number
        }
        Relationships: []
      }
      spatial_ref_sys: {
        Row: {
          auth_name: string | null
          auth_srid: number | null
          proj4text: string | null
          srid: number
          srtext: string | null
        }
        Insert: {
          auth_name?: string | null
          auth_srid?: number | null
          proj4text?: string | null
          srid: number
          srtext?: string | null
        }
        Update: {
          auth_name?: string | null
          auth_srid?: number | null
          proj4text?: string | null
          srid?: number
          srtext?: string | null
        }
        Relationships: []
      }
      tier_features: {
        Row: {
          created_at: string
          feature_limit: number | null
          feature_name: string
          id: string
          is_enabled: boolean
          tier: Database["public"]["Enums"]["user_tier"]
        }
        Insert: {
          created_at?: string
          feature_limit?: number | null
          feature_name: string
          id?: string
          is_enabled?: boolean
          tier: Database["public"]["Enums"]["user_tier"]
        }
        Update: {
          created_at?: string
          feature_limit?: number | null
          feature_name?: string
          id?: string
          is_enabled?: boolean
          tier?: Database["public"]["Enums"]["user_tier"]
        }
        Relationships: []
      }
      usage_tracking: {
        Row: {
          created_at: string
          feature_name: string
          id: string
          period_end: string
          period_start: string
          updated_at: string
          usage_count: number
          user_id: string
        }
        Insert: {
          created_at?: string
          feature_name: string
          id?: string
          period_end: string
          period_start: string
          updated_at?: string
          usage_count?: number
          user_id: string
        }
        Update: {
          created_at?: string
          feature_name?: string
          id?: string
          period_end?: string
          period_start?: string
          updated_at?: string
          usage_count?: number
          user_id?: string
        }
        Relationships: []
      }
      user_feedback: {
        Row: {
          business_id: string | null
          created_at: string
          feedback_type: string
          id: string
          message: string
          rating: number | null
          user_id: string
        }
        Insert: {
          business_id?: string | null
          created_at?: string
          feedback_type: string
          id?: string
          message: string
          rating?: number | null
          user_id: string
        }
        Update: {
          business_id?: string | null
          created_at?: string
          feedback_type?: string
          id?: string
          message?: string
          rating?: number | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "user_feedback_business_id_fkey"
            columns: ["business_id"]
            isOneToOne: false
            referencedRelation: "business_analytics"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "user_feedback_business_id_fkey"
            columns: ["business_id"]
            isOneToOne: false
            referencedRelation: "business_locations"
            referencedColumns: ["id"]
          },
        ]
      }
      user_preferences: {
        Row: {
          created_at: string | null
          currency: string | null
          data_sharing: boolean | null
          email_notifications: boolean | null
          id: string
          language: string | null
          marketing_emails: boolean | null
          push_notifications: boolean | null
          theme: string | null
          timezone: string | null
          updated_at: string | null
          user_id: string
        }
        Insert: {
          created_at?: string | null
          currency?: string | null
          data_sharing?: boolean | null
          email_notifications?: boolean | null
          id?: string
          language?: string | null
          marketing_emails?: boolean | null
          push_notifications?: boolean | null
          theme?: string | null
          timezone?: string | null
          updated_at?: string | null
          user_id: string
        }
        Update: {
          created_at?: string | null
          currency?: string | null
          data_sharing?: boolean | null
          email_notifications?: boolean | null
          id?: string
          language?: string | null
          marketing_emails?: boolean | null
          push_notifications?: boolean | null
          theme?: string | null
          timezone?: string | null
          updated_at?: string | null
          user_id?: string
        }
        Relationships: []
      }
      user_roles: {
        Row: {
          assigned_at: string | null
          assigned_by: string | null
          id: string
          role: Database["public"]["Enums"]["user_role"]
          user_id: string
        }
        Insert: {
          assigned_at?: string | null
          assigned_by?: string | null
          id?: string
          role?: Database["public"]["Enums"]["user_role"]
          user_id: string
        }
        Update: {
          assigned_at?: string | null
          assigned_by?: string | null
          id?: string
          role?: Database["public"]["Enums"]["user_role"]
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "user_roles_assigned_by_fkey"
            columns: ["assigned_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "user_roles_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      user_tiers: {
        Row: {
          created_at: string
          expires_at: string | null
          id: string
          is_active: boolean
          started_at: string
          tier: Database["public"]["Enums"]["user_tier"]
          user_id: string
        }
        Insert: {
          created_at?: string
          expires_at?: string | null
          id?: string
          is_active?: boolean
          started_at?: string
          tier?: Database["public"]["Enums"]["user_tier"]
          user_id: string
        }
        Update: {
          created_at?: string
          expires_at?: string | null
          id?: string
          is_active?: boolean
          started_at?: string
          tier?: Database["public"]["Enums"]["user_tier"]
          user_id?: string
        }
        Relationships: []
      }
    }
    Views: {
      business_analytics: {
        Row: {
          active_offers: number | null
          category_id: string | null
          certification_count: number | null
          created_at: string | null
          id: string | null
          last_updated: string | null
          member_count: number | null
          name: string | null
          rating: number | null
          status: string | null
        }
        Relationships: [
          {
            foreignKeyName: "business_locations_category_id_fkey"
            columns: ["category_id"]
            isOneToOne: false
            referencedRelation: "business_categories"
            referencedColumns: ["id"]
          },
        ]
      }
      community_stats: {
        Row: {
          action_count: number | null
          completed_actions: number | null
          created_at: string | null
          description: string | null
          id: string | null
          is_active: boolean | null
          last_updated: string | null
          member_count: number | null
          name: string | null
          needs_count: number | null
          total_funding: number | null
          total_funding_goal: number | null
        }
        Relationships: []
      }
      geography_columns: {
        Row: {
          coord_dimension: number | null
          f_geography_column: unknown | null
          f_table_catalog: unknown | null
          f_table_name: unknown | null
          f_table_schema: unknown | null
          srid: number | null
          type: string | null
        }
        Relationships: []
      }
      geometry_columns: {
        Row: {
          coord_dimension: number | null
          f_geometry_column: unknown | null
          f_table_catalog: string | null
          f_table_name: unknown | null
          f_table_schema: unknown | null
          srid: number | null
          type: string | null
        }
        Insert: {
          coord_dimension?: number | null
          f_geometry_column?: unknown | null
          f_table_catalog?: string | null
          f_table_name?: unknown | null
          f_table_schema?: unknown | null
          srid?: number | null
          type?: string | null
        }
        Update: {
          coord_dimension?: number | null
          f_geometry_column?: unknown | null
          f_table_catalog?: string | null
          f_table_name?: unknown | null
          f_table_schema?: unknown | null
          srid?: number | null
          type?: string | null
        }
        Relationships: []
      }
      mv_event_engagement: {
        Row: {
          attendees_auth: number | null
          business_id: string | null
          event_date: string | null
          event_id: string | null
          registrations_anon: number | null
          title: string | null
        }
        Relationships: [
          {
            foreignKeyName: "community_events_business_id_fkey"
            columns: ["business_id"]
            isOneToOne: false
            referencedRelation: "business_analytics"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "community_events_business_id_fkey"
            columns: ["business_id"]
            isOneToOne: false
            referencedRelation: "business_locations"
            referencedColumns: ["id"]
          },
        ]
      }
      mv_poll_option_counts: {
        Row: {
          business_id: string | null
          option_id: string | null
          option_text: string | null
          poll_id: string | null
          votes_anon: number | null
          votes_auth: number | null
        }
        Relationships: [
          {
            foreignKeyName: "community_polls_business_id_fkey"
            columns: ["business_id"]
            isOneToOne: false
            referencedRelation: "business_analytics"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "community_polls_business_id_fkey"
            columns: ["business_id"]
            isOneToOne: false
            referencedRelation: "business_locations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "poll_options_poll_id_fkey"
            columns: ["poll_id"]
            isOneToOne: false
            referencedRelation: "community_polls"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "poll_options_poll_id_fkey"
            columns: ["poll_id"]
            isOneToOne: false
            referencedRelation: "mv_poll_text_counts"
            referencedColumns: ["poll_id"]
          },
        ]
      }
      mv_poll_text_counts: {
        Row: {
          business_id: string | null
          poll_id: string | null
          text_responses_count: number | null
        }
        Relationships: [
          {
            foreignKeyName: "community_polls_business_id_fkey"
            columns: ["business_id"]
            isOneToOne: false
            referencedRelation: "business_analytics"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "community_polls_business_id_fkey"
            columns: ["business_id"]
            isOneToOne: false
            referencedRelation: "business_locations"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Functions: {
      _postgis_deprecate: {
        Args: { newname: string; oldname: string; version: string }
        Returns: undefined
      }
      _postgis_index_extent: {
        Args: { col: string; tbl: unknown }
        Returns: unknown
      }
      _postgis_pgsql_version: {
        Args: Record<PropertyKey, never>
        Returns: string
      }
      _postgis_scripts_pgsql_version: {
        Args: Record<PropertyKey, never>
        Returns: string
      }
      _postgis_selectivity: {
        Args: { att_name: string; geom: unknown; mode?: string; tbl: unknown }
        Returns: number
      }
      _st_3dintersects: {
        Args: { geom1: unknown; geom2: unknown }
        Returns: boolean
      }
      _st_bestsrid: {
        Args: { "": unknown }
        Returns: number
      }
      _st_contains: {
        Args: { geom1: unknown; geom2: unknown }
        Returns: boolean
      }
      _st_containsproperly: {
        Args: { geom1: unknown; geom2: unknown }
        Returns: boolean
      }
      _st_coveredby: {
        Args:
          | { geog1: unknown; geog2: unknown }
          | { geom1: unknown; geom2: unknown }
        Returns: boolean
      }
      _st_covers: {
        Args:
          | { geog1: unknown; geog2: unknown }
          | { geom1: unknown; geom2: unknown }
        Returns: boolean
      }
      _st_crosses: {
        Args: { geom1: unknown; geom2: unknown }
        Returns: boolean
      }
      _st_dwithin: {
        Args: {
          geog1: unknown
          geog2: unknown
          tolerance: number
          use_spheroid?: boolean
        }
        Returns: boolean
      }
      _st_equals: {
        Args: { geom1: unknown; geom2: unknown }
        Returns: boolean
      }
      _st_intersects: {
        Args: { geom1: unknown; geom2: unknown }
        Returns: boolean
      }
      _st_linecrossingdirection: {
        Args: { line1: unknown; line2: unknown }
        Returns: number
      }
      _st_longestline: {
        Args: { geom1: unknown; geom2: unknown }
        Returns: unknown
      }
      _st_maxdistance: {
        Args: { geom1: unknown; geom2: unknown }
        Returns: number
      }
      _st_orderingequals: {
        Args: { geom1: unknown; geom2: unknown }
        Returns: boolean
      }
      _st_overlaps: {
        Args: { geom1: unknown; geom2: unknown }
        Returns: boolean
      }
      _st_pointoutside: {
        Args: { "": unknown }
        Returns: unknown
      }
      _st_sortablehash: {
        Args: { geom: unknown }
        Returns: number
      }
      _st_touches: {
        Args: { geom1: unknown; geom2: unknown }
        Returns: boolean
      }
      _st_voronoi: {
        Args: {
          clip?: unknown
          g1: unknown
          return_polygons?: boolean
          tolerance?: number
        }
        Returns: unknown
      }
      _st_within: {
        Args: { geom1: unknown; geom2: unknown }
        Returns: boolean
      }
      addauth: {
        Args: { "": string }
        Returns: boolean
      }
      addgeometrycolumn: {
        Args:
          | {
              catalog_name: string
              column_name: string
              new_dim: number
              new_srid_in: number
              new_type: string
              schema_name: string
              table_name: string
              use_typmod?: boolean
            }
          | {
              column_name: string
              new_dim: number
              new_srid: number
              new_type: string
              schema_name: string
              table_name: string
              use_typmod?: boolean
            }
          | {
              column_name: string
              new_dim: number
              new_srid: number
              new_type: string
              table_name: string
              use_typmod?: boolean
            }
        Returns: string
      }
      approve_brand_sponsorship: {
        Args: { p_approved_by: string; p_sponsorship_id: string }
        Returns: undefined
      }
      box: {
        Args: { "": unknown } | { "": unknown }
        Returns: unknown
      }
      box2d: {
        Args: { "": unknown } | { "": unknown }
        Returns: unknown
      }
      box2d_in: {
        Args: { "": unknown }
        Returns: unknown
      }
      box2d_out: {
        Args: { "": unknown }
        Returns: unknown
      }
      box2df_in: {
        Args: { "": unknown }
        Returns: unknown
      }
      box2df_out: {
        Args: { "": unknown }
        Returns: unknown
      }
      box3d: {
        Args: { "": unknown } | { "": unknown }
        Returns: unknown
      }
      box3d_in: {
        Args: { "": unknown }
        Returns: unknown
      }
      box3d_out: {
        Args: { "": unknown }
        Returns: unknown
      }
      box3dtobox: {
        Args: { "": unknown }
        Returns: unknown
      }
      bytea: {
        Args: { "": unknown } | { "": unknown }
        Returns: string
      }
      calculate_community_impact: {
        Args: { p_community_id: string }
        Returns: number
      }
      calculate_member_rewards: {
        Args: { p_community_id: string; p_user_id: string }
        Returns: number
      }
      calculate_platform_commission: {
        Args: { amount: number }
        Returns: number
      }
      can_moderate_community: {
        Args: { p_community_id: string; p_user_id: string }
        Returns: boolean
      }
      can_user_perform_action: {
        Args: { p_feature_name: string; p_user_id: string }
        Returns: boolean
      }
      complete_sponsorship_payment: {
        Args: { payment_intent_id: string; sponsorship_id: string }
        Returns: undefined
      }
      count_event_attendees_for_business: {
        Args: { p_business_id: string; p_start_date: string }
        Returns: number
      }
      count_poll_votes_for_user: {
        Args: { p_start_date: string; p_user_id: string }
        Returns: number
      }
      count_post_interactions_for_user: {
        Args: { p_start_date: string; p_user_id: string }
        Returns: {
          comments: number
          likes: number
        }[]
      }
      create_brand_sponsorship: {
        Args: {
          p_amount: number
          p_brand_id: string
          p_community_id: string
          p_need_id: string
        }
        Returns: string
      }
      create_community_action: {
        Args: {
          p_community_id: string
          p_created_by: string
          p_description: string
          p_end_date?: string
          p_impact_metrics: Json
          p_required_validations?: number
          p_start_date?: string
          p_title: string
          p_type: string
        }
        Returns: string
      }
      create_notification: {
        Args: {
          p_data?: Json
          p_message?: string
          p_title: string
          p_type: string
          p_user_id: string
        }
        Returns: string
      }
      disablelongtransactions: {
        Args: Record<PropertyKey, never>
        Returns: string
      }
      dropgeometrycolumn: {
        Args:
          | {
              catalog_name: string
              column_name: string
              schema_name: string
              table_name: string
            }
          | { column_name: string; schema_name: string; table_name: string }
          | { column_name: string; table_name: string }
        Returns: string
      }
      dropgeometrytable: {
        Args:
          | { catalog_name: string; schema_name: string; table_name: string }
          | { schema_name: string; table_name: string }
          | { table_name: string }
        Returns: string
      }
      email_matches_invite: {
        Args: { invite_email: string }
        Returns: boolean
      }
      enablelongtransactions: {
        Args: Record<PropertyKey, never>
        Returns: string
      }
      equals: {
        Args: { geom1: unknown; geom2: unknown }
        Returns: boolean
      }
      generate_link_token: {
        Args: Record<PropertyKey, never>
        Returns: string
      }
      geography: {
        Args: { "": string } | { "": unknown }
        Returns: unknown
      }
      geography_analyze: {
        Args: { "": unknown }
        Returns: boolean
      }
      geography_gist_compress: {
        Args: { "": unknown }
        Returns: unknown
      }
      geography_gist_decompress: {
        Args: { "": unknown }
        Returns: unknown
      }
      geography_out: {
        Args: { "": unknown }
        Returns: unknown
      }
      geography_send: {
        Args: { "": unknown }
        Returns: string
      }
      geography_spgist_compress_nd: {
        Args: { "": unknown }
        Returns: unknown
      }
      geography_typmod_in: {
        Args: { "": unknown[] }
        Returns: number
      }
      geography_typmod_out: {
        Args: { "": number }
        Returns: unknown
      }
      geometry: {
        Args:
          | { "": string }
          | { "": string }
          | { "": unknown }
          | { "": unknown }
          | { "": unknown }
          | { "": unknown }
          | { "": unknown }
          | { "": unknown }
        Returns: unknown
      }
      geometry_above: {
        Args: { geom1: unknown; geom2: unknown }
        Returns: boolean
      }
      geometry_analyze: {
        Args: { "": unknown }
        Returns: boolean
      }
      geometry_below: {
        Args: { geom1: unknown; geom2: unknown }
        Returns: boolean
      }
      geometry_cmp: {
        Args: { geom1: unknown; geom2: unknown }
        Returns: number
      }
      geometry_contained_3d: {
        Args: { geom1: unknown; geom2: unknown }
        Returns: boolean
      }
      geometry_contains: {
        Args: { geom1: unknown; geom2: unknown }
        Returns: boolean
      }
      geometry_contains_3d: {
        Args: { geom1: unknown; geom2: unknown }
        Returns: boolean
      }
      geometry_distance_box: {
        Args: { geom1: unknown; geom2: unknown }
        Returns: number
      }
      geometry_distance_centroid: {
        Args: { geom1: unknown; geom2: unknown }
        Returns: number
      }
      geometry_eq: {
        Args: { geom1: unknown; geom2: unknown }
        Returns: boolean
      }
      geometry_ge: {
        Args: { geom1: unknown; geom2: unknown }
        Returns: boolean
      }
      geometry_gist_compress_2d: {
        Args: { "": unknown }
        Returns: unknown
      }
      geometry_gist_compress_nd: {
        Args: { "": unknown }
        Returns: unknown
      }
      geometry_gist_decompress_2d: {
        Args: { "": unknown }
        Returns: unknown
      }
      geometry_gist_decompress_nd: {
        Args: { "": unknown }
        Returns: unknown
      }
      geometry_gist_sortsupport_2d: {
        Args: { "": unknown }
        Returns: undefined
      }
      geometry_gt: {
        Args: { geom1: unknown; geom2: unknown }
        Returns: boolean
      }
      geometry_hash: {
        Args: { "": unknown }
        Returns: number
      }
      geometry_in: {
        Args: { "": unknown }
        Returns: unknown
      }
      geometry_le: {
        Args: { geom1: unknown; geom2: unknown }
        Returns: boolean
      }
      geometry_left: {
        Args: { geom1: unknown; geom2: unknown }
        Returns: boolean
      }
      geometry_lt: {
        Args: { geom1: unknown; geom2: unknown }
        Returns: boolean
      }
      geometry_out: {
        Args: { "": unknown }
        Returns: unknown
      }
      geometry_overabove: {
        Args: { geom1: unknown; geom2: unknown }
        Returns: boolean
      }
      geometry_overbelow: {
        Args: { geom1: unknown; geom2: unknown }
        Returns: boolean
      }
      geometry_overlaps: {
        Args: { geom1: unknown; geom2: unknown }
        Returns: boolean
      }
      geometry_overlaps_3d: {
        Args: { geom1: unknown; geom2: unknown }
        Returns: boolean
      }
      geometry_overleft: {
        Args: { geom1: unknown; geom2: unknown }
        Returns: boolean
      }
      geometry_overright: {
        Args: { geom1: unknown; geom2: unknown }
        Returns: boolean
      }
      geometry_recv: {
        Args: { "": unknown }
        Returns: unknown
      }
      geometry_right: {
        Args: { geom1: unknown; geom2: unknown }
        Returns: boolean
      }
      geometry_same: {
        Args: { geom1: unknown; geom2: unknown }
        Returns: boolean
      }
      geometry_same_3d: {
        Args: { geom1: unknown; geom2: unknown }
        Returns: boolean
      }
      geometry_send: {
        Args: { "": unknown }
        Returns: string
      }
      geometry_sortsupport: {
        Args: { "": unknown }
        Returns: undefined
      }
      geometry_spgist_compress_2d: {
        Args: { "": unknown }
        Returns: unknown
      }
      geometry_spgist_compress_3d: {
        Args: { "": unknown }
        Returns: unknown
      }
      geometry_spgist_compress_nd: {
        Args: { "": unknown }
        Returns: unknown
      }
      geometry_typmod_in: {
        Args: { "": unknown[] }
        Returns: number
      }
      geometry_typmod_out: {
        Args: { "": number }
        Returns: unknown
      }
      geometry_within: {
        Args: { geom1: unknown; geom2: unknown }
        Returns: boolean
      }
      geometrytype: {
        Args: { "": unknown } | { "": unknown }
        Returns: string
      }
      geomfromewkb: {
        Args: { "": string }
        Returns: unknown
      }
      geomfromewkt: {
        Args: { "": string }
        Returns: unknown
      }
      get_brand_coordinates: {
        Args: { p_brand_id: string }
        Returns: {
          latitude: number
          longitude: number
        }[]
      }
      get_business_analytics_optimized: {
        Args: { p_business_id: string; p_user_id: string }
        Returns: {
          active_offers: number
          business_id: string
          business_name: string
          certification_count: number
          member_count: number
          rating: number
        }[]
      }
      get_business_interaction_count: {
        Args: {
          p_business_id: string
          p_end_date: string
          p_start_date: string
        }
        Returns: number
      }
      get_certification_price: {
        Args: { p_certification_id: string }
        Returns: number
      }
      get_community_dashboard_data: {
        Args: { p_user_id: string }
        Returns: {
          action_count: number
          community_id: string
          community_name: string
          is_active: boolean
          member_count: number
          user_role: string
        }[]
      }
      get_community_dashboard_optimized: {
        Args: { p_user_id: string }
        Returns: {
          action_count: number
          community_id: string
          community_name: string
          completed_actions: number
          is_active: boolean
          member_count: number
          total_funding: number
          user_role: string
        }[]
      }
      get_conscious_brands_for_map: {
        Args: Record<PropertyKey, never>
        Returns: {
          brand_address: string
          brand_location: Json
          brand_name: string
          certification_count: number
          communities: string[]
          id: string
          latitude: number
          longitude: number
        }[]
      }
      get_error_stats: {
        Args: { p_end_date?: string; p_start_date?: string }
        Returns: {
          critical_errors: number
          most_common_error: string
          resolved_errors: number
          total_errors: number
        }[]
      }
      get_event_engagement_for_business: {
        Args: { p_business_id: string }
        Returns: {
          attendees_auth: number
          event_date: string
          id: string
          registrations_anon: number
          title: string
        }[]
      }
      get_organization_stats: {
        Args: { p_business_id: string }
        Returns: {
          active_polls: number
          pending_requests: number
          recent_activity_count: number
          total_members: number
          total_poll_responses: number
        }[]
      }
      get_poll_option_counts_for_business: {
        Args: { p_business_id: string }
        Returns: {
          option_id: string
          option_text: string
          poll_id: string
          votes_anon: number
          votes_auth: number
        }[]
      }
      get_poll_text_counts_for_business: {
        Args: { p_business_id: string }
        Returns: {
          poll_id: string
          text_responses_count: number
        }[]
      }
      get_polls_for_business: {
        Args: { p_business_id: string }
        Returns: {
          created_at: string
          expires_at: string
          id: string
          poll_type: string
          question: string
        }[]
      }
      get_proj4_from_srid: {
        Args: { "": number }
        Returns: string
      }
      get_sponsorship_opportunities: {
        Args: { p_brand_id?: string }
        Returns: {
          community_description: string
          community_id: string
          community_name: string
          current_funding: number
          funding_goal: number
          member_count: number
          need_description: string
          need_id: string
          need_title: string
        }[]
      }
      get_unread_notification_count: {
        Args: { p_user_id: string }
        Returns: number
      }
      get_user_community_brands: {
        Args: { p_user_id: string }
        Returns: {
          brand_id: string
        }[]
      }
      get_user_tier: {
        Args: { p_user_id: string }
        Returns: Database["public"]["Enums"]["user_tier"]
      }
      gettransactionid: {
        Args: Record<PropertyKey, never>
        Returns: unknown
      }
      gidx_in: {
        Args: { "": unknown }
        Returns: unknown
      }
      gidx_out: {
        Args: { "": unknown }
        Returns: unknown
      }
      handle_community_creation: {
        Args: {
          p_core_values: string[]
          p_creator_id: string
          p_description: string
          p_image_url?: string
          p_invitation_rules?: Json
          p_name: string
          p_questionnaire?: Json
        }
        Returns: string
      }
      handle_failed_challenge: {
        Args: {
          p_application_id: string
          p_business_id: string
          p_certification_id: string
          p_challenge_id: string
        }
        Returns: undefined
      }
      has_role: {
        Args: {
          role_name: Database["public"]["Enums"]["user_role"]
          user_id: string
        }
        Returns: boolean
      }
      increment_link_stat: {
        Args: { p_link_token: string; p_stat_type: string }
        Returns: undefined
      }
      increment_usage: {
        Args: { p_feature_name: string; p_user_id: string }
        Returns: undefined
      }
      is_business_associated: {
        Args: { p_user_id: string }
        Returns: boolean
      }
      is_business_manager: {
        Args: { p_business_id: string; p_user_id: string }
        Returns: boolean
      }
      is_business_owner_or_admin: {
        Args: { p_business_id: string; p_user_id: string }
        Returns: boolean
      }
      is_cert_collaborator_or_creator: {
        Args: { p_cert_id: string; p_user_id: string }
        Returns: boolean
      }
      is_community_member: {
        Args: { p_community_id: string; p_user_id: string }
        Returns: boolean
      }
      join_community: {
        Args:
          | {
              p_community_id: string
              p_questionnaire_responses?: Json
              p_user_id: string
            }
          | { p_community_id: string; p_user_id: string }
        Returns: undefined
      }
      json: {
        Args: { "": unknown }
        Returns: Json
      }
      jsonb: {
        Args: { "": unknown }
        Returns: Json
      }
      log_error: {
        Args:
          | {
              p_context?: Json
              p_error_message: string
              p_error_stack?: string
              p_severity?: string
              p_user_id: string
            }
          | {
              p_error_info?: Json
              p_error_message: string
              p_error_stack?: string
              p_severity?: string
              p_url?: string
              p_user_agent?: string
              p_user_id?: string
            }
        Returns: string
      }
      longtransactionsenabled: {
        Args: Record<PropertyKey, never>
        Returns: boolean
      }
      mark_notification_read: {
        Args: { p_notification_id: string; p_user_id: string }
        Returns: undefined
      }
      path: {
        Args: { "": unknown }
        Returns: unknown
      }
      pgis_asflatgeobuf_finalfn: {
        Args: { "": unknown }
        Returns: string
      }
      pgis_asgeobuf_finalfn: {
        Args: { "": unknown }
        Returns: string
      }
      pgis_asmvt_finalfn: {
        Args: { "": unknown }
        Returns: string
      }
      pgis_asmvt_serialfn: {
        Args: { "": unknown }
        Returns: string
      }
      pgis_geometry_clusterintersecting_finalfn: {
        Args: { "": unknown }
        Returns: unknown[]
      }
      pgis_geometry_clusterwithin_finalfn: {
        Args: { "": unknown }
        Returns: unknown[]
      }
      pgis_geometry_collect_finalfn: {
        Args: { "": unknown }
        Returns: unknown
      }
      pgis_geometry_makeline_finalfn: {
        Args: { "": unknown }
        Returns: unknown
      }
      pgis_geometry_polygonize_finalfn: {
        Args: { "": unknown }
        Returns: unknown
      }
      pgis_geometry_union_parallel_finalfn: {
        Args: { "": unknown }
        Returns: unknown
      }
      pgis_geometry_union_parallel_serialfn: {
        Args: { "": unknown }
        Returns: string
      }
      point: {
        Args: { "": unknown }
        Returns: unknown
      }
      polygon: {
        Args: { "": unknown }
        Returns: unknown
      }
      populate_geometry_columns: {
        Args:
          | { tbl_oid: unknown; use_typmod?: boolean }
          | { use_typmod?: boolean }
        Returns: string
      }
      postgis_addbbox: {
        Args: { "": unknown }
        Returns: unknown
      }
      postgis_constraint_dims: {
        Args: { geomcolumn: string; geomschema: string; geomtable: string }
        Returns: number
      }
      postgis_constraint_srid: {
        Args: { geomcolumn: string; geomschema: string; geomtable: string }
        Returns: number
      }
      postgis_constraint_type: {
        Args: { geomcolumn: string; geomschema: string; geomtable: string }
        Returns: string
      }
      postgis_dropbbox: {
        Args: { "": unknown }
        Returns: unknown
      }
      postgis_extensions_upgrade: {
        Args: Record<PropertyKey, never>
        Returns: string
      }
      postgis_full_version: {
        Args: Record<PropertyKey, never>
        Returns: string
      }
      postgis_geos_noop: {
        Args: { "": unknown }
        Returns: unknown
      }
      postgis_geos_version: {
        Args: Record<PropertyKey, never>
        Returns: string
      }
      postgis_getbbox: {
        Args: { "": unknown }
        Returns: unknown
      }
      postgis_hasbbox: {
        Args: { "": unknown }
        Returns: boolean
      }
      postgis_index_supportfn: {
        Args: { "": unknown }
        Returns: unknown
      }
      postgis_lib_build_date: {
        Args: Record<PropertyKey, never>
        Returns: string
      }
      postgis_lib_revision: {
        Args: Record<PropertyKey, never>
        Returns: string
      }
      postgis_lib_version: {
        Args: Record<PropertyKey, never>
        Returns: string
      }
      postgis_libjson_version: {
        Args: Record<PropertyKey, never>
        Returns: string
      }
      postgis_liblwgeom_version: {
        Args: Record<PropertyKey, never>
        Returns: string
      }
      postgis_libprotobuf_version: {
        Args: Record<PropertyKey, never>
        Returns: string
      }
      postgis_libxml_version: {
        Args: Record<PropertyKey, never>
        Returns: string
      }
      postgis_noop: {
        Args: { "": unknown }
        Returns: unknown
      }
      postgis_proj_version: {
        Args: Record<PropertyKey, never>
        Returns: string
      }
      postgis_scripts_build_date: {
        Args: Record<PropertyKey, never>
        Returns: string
      }
      postgis_scripts_installed: {
        Args: Record<PropertyKey, never>
        Returns: string
      }
      postgis_scripts_released: {
        Args: Record<PropertyKey, never>
        Returns: string
      }
      postgis_svn_version: {
        Args: Record<PropertyKey, never>
        Returns: string
      }
      postgis_type_name: {
        Args: {
          coord_dimension: number
          geomname: string
          use_new_name?: boolean
        }
        Returns: string
      }
      postgis_typmod_dims: {
        Args: { "": number }
        Returns: number
      }
      postgis_typmod_srid: {
        Args: { "": number }
        Returns: number
      }
      postgis_typmod_type: {
        Args: { "": number }
        Returns: string
      }
      postgis_version: {
        Args: Record<PropertyKey, never>
        Returns: string
      }
      postgis_wagyu_version: {
        Args: Record<PropertyKey, never>
        Returns: string
      }
      process_reward_distribution: {
        Args: { p_community_id: string }
        Returns: number
      }
      refresh_all_materialized_views: {
        Args: Record<PropertyKey, never>
        Returns: undefined
      }
      refresh_business_analytics: {
        Args: Record<PropertyKey, never>
        Returns: undefined
      }
      refresh_community_stats: {
        Args: Record<PropertyKey, never>
        Returns: undefined
      }
      search_profiles: {
        Args: { p_query: string }
        Returns: {
          email: string
          full_name: string
          id: string
        }[]
      }
      setup_certification_ownerships: {
        Args: { p_certification_id: string }
        Returns: undefined
      }
      spheroid_in: {
        Args: { "": unknown }
        Returns: unknown
      }
      spheroid_out: {
        Args: { "": unknown }
        Returns: unknown
      }
      st_3dclosestpoint: {
        Args: { geom1: unknown; geom2: unknown }
        Returns: unknown
      }
      st_3ddistance: {
        Args: { geom1: unknown; geom2: unknown }
        Returns: number
      }
      st_3dintersects: {
        Args: { geom1: unknown; geom2: unknown }
        Returns: boolean
      }
      st_3dlength: {
        Args: { "": unknown }
        Returns: number
      }
      st_3dlongestline: {
        Args: { geom1: unknown; geom2: unknown }
        Returns: unknown
      }
      st_3dmakebox: {
        Args: { geom1: unknown; geom2: unknown }
        Returns: unknown
      }
      st_3dmaxdistance: {
        Args: { geom1: unknown; geom2: unknown }
        Returns: number
      }
      st_3dperimeter: {
        Args: { "": unknown }
        Returns: number
      }
      st_3dshortestline: {
        Args: { geom1: unknown; geom2: unknown }
        Returns: unknown
      }
      st_addpoint: {
        Args: { geom1: unknown; geom2: unknown }
        Returns: unknown
      }
      st_angle: {
        Args:
          | { line1: unknown; line2: unknown }
          | { pt1: unknown; pt2: unknown; pt3: unknown; pt4?: unknown }
        Returns: number
      }
      st_area: {
        Args:
          | { "": string }
          | { "": unknown }
          | { geog: unknown; use_spheroid?: boolean }
        Returns: number
      }
      st_area2d: {
        Args: { "": unknown }
        Returns: number
      }
      st_asbinary: {
        Args: { "": unknown } | { "": unknown }
        Returns: string
      }
      st_asencodedpolyline: {
        Args: { geom: unknown; nprecision?: number }
        Returns: string
      }
      st_asewkb: {
        Args: { "": unknown }
        Returns: string
      }
      st_asewkt: {
        Args: { "": string } | { "": unknown } | { "": unknown }
        Returns: string
      }
      st_asgeojson: {
        Args:
          | { "": string }
          | { geog: unknown; maxdecimaldigits?: number; options?: number }
          | { geom: unknown; maxdecimaldigits?: number; options?: number }
          | {
              geom_column?: string
              maxdecimaldigits?: number
              pretty_bool?: boolean
              r: Record<string, unknown>
            }
        Returns: string
      }
      st_asgml: {
        Args:
          | { "": string }
          | {
              geog: unknown
              id?: string
              maxdecimaldigits?: number
              nprefix?: string
              options?: number
            }
          | {
              geog: unknown
              id?: string
              maxdecimaldigits?: number
              nprefix?: string
              options?: number
              version: number
            }
          | {
              geom: unknown
              id?: string
              maxdecimaldigits?: number
              nprefix?: string
              options?: number
              version: number
            }
          | { geom: unknown; maxdecimaldigits?: number; options?: number }
        Returns: string
      }
      st_ashexewkb: {
        Args: { "": unknown }
        Returns: string
      }
      st_askml: {
        Args:
          | { "": string }
          | { geog: unknown; maxdecimaldigits?: number; nprefix?: string }
          | { geom: unknown; maxdecimaldigits?: number; nprefix?: string }
        Returns: string
      }
      st_aslatlontext: {
        Args: { geom: unknown; tmpl?: string }
        Returns: string
      }
      st_asmarc21: {
        Args: { format?: string; geom: unknown }
        Returns: string
      }
      st_asmvtgeom: {
        Args: {
          bounds: unknown
          buffer?: number
          clip_geom?: boolean
          extent?: number
          geom: unknown
        }
        Returns: unknown
      }
      st_assvg: {
        Args:
          | { "": string }
          | { geog: unknown; maxdecimaldigits?: number; rel?: number }
          | { geom: unknown; maxdecimaldigits?: number; rel?: number }
        Returns: string
      }
      st_astext: {
        Args: { "": string } | { "": unknown } | { "": unknown }
        Returns: string
      }
      st_astwkb: {
        Args:
          | {
              geom: unknown[]
              ids: number[]
              prec?: number
              prec_m?: number
              prec_z?: number
              with_boxes?: boolean
              with_sizes?: boolean
            }
          | {
              geom: unknown
              prec?: number
              prec_m?: number
              prec_z?: number
              with_boxes?: boolean
              with_sizes?: boolean
            }
        Returns: string
      }
      st_asx3d: {
        Args: { geom: unknown; maxdecimaldigits?: number; options?: number }
        Returns: string
      }
      st_azimuth: {
        Args:
          | { geog1: unknown; geog2: unknown }
          | { geom1: unknown; geom2: unknown }
        Returns: number
      }
      st_boundary: {
        Args: { "": unknown }
        Returns: unknown
      }
      st_boundingdiagonal: {
        Args: { fits?: boolean; geom: unknown }
        Returns: unknown
      }
      st_buffer: {
        Args:
          | { geom: unknown; options?: string; radius: number }
          | { geom: unknown; quadsegs: number; radius: number }
        Returns: unknown
      }
      st_buildarea: {
        Args: { "": unknown }
        Returns: unknown
      }
      st_centroid: {
        Args: { "": string } | { "": unknown }
        Returns: unknown
      }
      st_cleangeometry: {
        Args: { "": unknown }
        Returns: unknown
      }
      st_clipbybox2d: {
        Args: { box: unknown; geom: unknown }
        Returns: unknown
      }
      st_closestpoint: {
        Args: { geom1: unknown; geom2: unknown }
        Returns: unknown
      }
      st_clusterintersecting: {
        Args: { "": unknown[] }
        Returns: unknown[]
      }
      st_collect: {
        Args: { "": unknown[] } | { geom1: unknown; geom2: unknown }
        Returns: unknown
      }
      st_collectionextract: {
        Args: { "": unknown }
        Returns: unknown
      }
      st_collectionhomogenize: {
        Args: { "": unknown }
        Returns: unknown
      }
      st_concavehull: {
        Args: {
          param_allow_holes?: boolean
          param_geom: unknown
          param_pctconvex: number
        }
        Returns: unknown
      }
      st_contains: {
        Args: { geom1: unknown; geom2: unknown }
        Returns: boolean
      }
      st_containsproperly: {
        Args: { geom1: unknown; geom2: unknown }
        Returns: boolean
      }
      st_convexhull: {
        Args: { "": unknown }
        Returns: unknown
      }
      st_coorddim: {
        Args: { geometry: unknown }
        Returns: number
      }
      st_coveredby: {
        Args:
          | { geog1: unknown; geog2: unknown }
          | { geom1: unknown; geom2: unknown }
        Returns: boolean
      }
      st_covers: {
        Args:
          | { geog1: unknown; geog2: unknown }
          | { geom1: unknown; geom2: unknown }
        Returns: boolean
      }
      st_crosses: {
        Args: { geom1: unknown; geom2: unknown }
        Returns: boolean
      }
      st_curvetoline: {
        Args: { flags?: number; geom: unknown; tol?: number; toltype?: number }
        Returns: unknown
      }
      st_delaunaytriangles: {
        Args: { flags?: number; g1: unknown; tolerance?: number }
        Returns: unknown
      }
      st_difference: {
        Args: { geom1: unknown; geom2: unknown; gridsize?: number }
        Returns: unknown
      }
      st_dimension: {
        Args: { "": unknown }
        Returns: number
      }
      st_disjoint: {
        Args: { geom1: unknown; geom2: unknown }
        Returns: boolean
      }
      st_distance: {
        Args:
          | { geog1: unknown; geog2: unknown; use_spheroid?: boolean }
          | { geom1: unknown; geom2: unknown }
        Returns: number
      }
      st_distancesphere: {
        Args:
          | { geom1: unknown; geom2: unknown }
          | { geom1: unknown; geom2: unknown; radius: number }
        Returns: number
      }
      st_distancespheroid: {
        Args: { geom1: unknown; geom2: unknown }
        Returns: number
      }
      st_dump: {
        Args: { "": unknown }
        Returns: Database["public"]["CompositeTypes"]["geometry_dump"][]
      }
      st_dumppoints: {
        Args: { "": unknown }
        Returns: Database["public"]["CompositeTypes"]["geometry_dump"][]
      }
      st_dumprings: {
        Args: { "": unknown }
        Returns: Database["public"]["CompositeTypes"]["geometry_dump"][]
      }
      st_dumpsegments: {
        Args: { "": unknown }
        Returns: Database["public"]["CompositeTypes"]["geometry_dump"][]
      }
      st_dwithin: {
        Args: {
          geog1: unknown
          geog2: unknown
          tolerance: number
          use_spheroid?: boolean
        }
        Returns: boolean
      }
      st_endpoint: {
        Args: { "": unknown }
        Returns: unknown
      }
      st_envelope: {
        Args: { "": unknown }
        Returns: unknown
      }
      st_equals: {
        Args: { geom1: unknown; geom2: unknown }
        Returns: boolean
      }
      st_expand: {
        Args:
          | { box: unknown; dx: number; dy: number }
          | { box: unknown; dx: number; dy: number; dz?: number }
          | { dm?: number; dx: number; dy: number; dz?: number; geom: unknown }
        Returns: unknown
      }
      st_exteriorring: {
        Args: { "": unknown }
        Returns: unknown
      }
      st_flipcoordinates: {
        Args: { "": unknown }
        Returns: unknown
      }
      st_force2d: {
        Args: { "": unknown }
        Returns: unknown
      }
      st_force3d: {
        Args: { geom: unknown; zvalue?: number }
        Returns: unknown
      }
      st_force3dm: {
        Args: { geom: unknown; mvalue?: number }
        Returns: unknown
      }
      st_force3dz: {
        Args: { geom: unknown; zvalue?: number }
        Returns: unknown
      }
      st_force4d: {
        Args: { geom: unknown; mvalue?: number; zvalue?: number }
        Returns: unknown
      }
      st_forcecollection: {
        Args: { "": unknown }
        Returns: unknown
      }
      st_forcecurve: {
        Args: { "": unknown }
        Returns: unknown
      }
      st_forcepolygonccw: {
        Args: { "": unknown }
        Returns: unknown
      }
      st_forcepolygoncw: {
        Args: { "": unknown }
        Returns: unknown
      }
      st_forcerhr: {
        Args: { "": unknown }
        Returns: unknown
      }
      st_forcesfs: {
        Args: { "": unknown }
        Returns: unknown
      }
      st_generatepoints: {
        Args:
          | { area: unknown; npoints: number }
          | { area: unknown; npoints: number; seed: number }
        Returns: unknown
      }
      st_geogfromtext: {
        Args: { "": string }
        Returns: unknown
      }
      st_geogfromwkb: {
        Args: { "": string }
        Returns: unknown
      }
      st_geographyfromtext: {
        Args: { "": string }
        Returns: unknown
      }
      st_geohash: {
        Args:
          | { geog: unknown; maxchars?: number }
          | { geom: unknown; maxchars?: number }
        Returns: string
      }
      st_geomcollfromtext: {
        Args: { "": string }
        Returns: unknown
      }
      st_geomcollfromwkb: {
        Args: { "": string }
        Returns: unknown
      }
      st_geometricmedian: {
        Args: {
          fail_if_not_converged?: boolean
          g: unknown
          max_iter?: number
          tolerance?: number
        }
        Returns: unknown
      }
      st_geometryfromtext: {
        Args: { "": string }
        Returns: unknown
      }
      st_geometrytype: {
        Args: { "": unknown }
        Returns: string
      }
      st_geomfromewkb: {
        Args: { "": string }
        Returns: unknown
      }
      st_geomfromewkt: {
        Args: { "": string }
        Returns: unknown
      }
      st_geomfromgeojson: {
        Args: { "": Json } | { "": Json } | { "": string }
        Returns: unknown
      }
      st_geomfromgml: {
        Args: { "": string }
        Returns: unknown
      }
      st_geomfromkml: {
        Args: { "": string }
        Returns: unknown
      }
      st_geomfrommarc21: {
        Args: { marc21xml: string }
        Returns: unknown
      }
      st_geomfromtext: {
        Args: { "": string }
        Returns: unknown
      }
      st_geomfromtwkb: {
        Args: { "": string }
        Returns: unknown
      }
      st_geomfromwkb: {
        Args: { "": string }
        Returns: unknown
      }
      st_gmltosql: {
        Args: { "": string }
        Returns: unknown
      }
      st_hasarc: {
        Args: { geometry: unknown }
        Returns: boolean
      }
      st_hausdorffdistance: {
        Args: { geom1: unknown; geom2: unknown }
        Returns: number
      }
      st_hexagon: {
        Args: { cell_i: number; cell_j: number; origin?: unknown; size: number }
        Returns: unknown
      }
      st_hexagongrid: {
        Args: { bounds: unknown; size: number }
        Returns: Record<string, unknown>[]
      }
      st_interpolatepoint: {
        Args: { line: unknown; point: unknown }
        Returns: number
      }
      st_intersection: {
        Args: { geom1: unknown; geom2: unknown; gridsize?: number }
        Returns: unknown
      }
      st_intersects: {
        Args:
          | { geog1: unknown; geog2: unknown }
          | { geom1: unknown; geom2: unknown }
        Returns: boolean
      }
      st_isclosed: {
        Args: { "": unknown }
        Returns: boolean
      }
      st_iscollection: {
        Args: { "": unknown }
        Returns: boolean
      }
      st_isempty: {
        Args: { "": unknown }
        Returns: boolean
      }
      st_ispolygonccw: {
        Args: { "": unknown }
        Returns: boolean
      }
      st_ispolygoncw: {
        Args: { "": unknown }
        Returns: boolean
      }
      st_isring: {
        Args: { "": unknown }
        Returns: boolean
      }
      st_issimple: {
        Args: { "": unknown }
        Returns: boolean
      }
      st_isvalid: {
        Args: { "": unknown }
        Returns: boolean
      }
      st_isvaliddetail: {
        Args: { flags?: number; geom: unknown }
        Returns: Database["public"]["CompositeTypes"]["valid_detail"]
      }
      st_isvalidreason: {
        Args: { "": unknown }
        Returns: string
      }
      st_isvalidtrajectory: {
        Args: { "": unknown }
        Returns: boolean
      }
      st_length: {
        Args:
          | { "": string }
          | { "": unknown }
          | { geog: unknown; use_spheroid?: boolean }
        Returns: number
      }
      st_length2d: {
        Args: { "": unknown }
        Returns: number
      }
      st_letters: {
        Args: { font?: Json; letters: string }
        Returns: unknown
      }
      st_linecrossingdirection: {
        Args: { line1: unknown; line2: unknown }
        Returns: number
      }
      st_linefromencodedpolyline: {
        Args: { nprecision?: number; txtin: string }
        Returns: unknown
      }
      st_linefrommultipoint: {
        Args: { "": unknown }
        Returns: unknown
      }
      st_linefromtext: {
        Args: { "": string }
        Returns: unknown
      }
      st_linefromwkb: {
        Args: { "": string }
        Returns: unknown
      }
      st_linelocatepoint: {
        Args: { geom1: unknown; geom2: unknown }
        Returns: number
      }
      st_linemerge: {
        Args: { "": unknown }
        Returns: unknown
      }
      st_linestringfromwkb: {
        Args: { "": string }
        Returns: unknown
      }
      st_linetocurve: {
        Args: { geometry: unknown }
        Returns: unknown
      }
      st_locatealong: {
        Args: { geometry: unknown; leftrightoffset?: number; measure: number }
        Returns: unknown
      }
      st_locatebetween: {
        Args: {
          frommeasure: number
          geometry: unknown
          leftrightoffset?: number
          tomeasure: number
        }
        Returns: unknown
      }
      st_locatebetweenelevations: {
        Args: { fromelevation: number; geometry: unknown; toelevation: number }
        Returns: unknown
      }
      st_longestline: {
        Args: { geom1: unknown; geom2: unknown }
        Returns: unknown
      }
      st_m: {
        Args: { "": unknown }
        Returns: number
      }
      st_makebox2d: {
        Args: { geom1: unknown; geom2: unknown }
        Returns: unknown
      }
      st_makeline: {
        Args: { "": unknown[] } | { geom1: unknown; geom2: unknown }
        Returns: unknown
      }
      st_makepolygon: {
        Args: { "": unknown }
        Returns: unknown
      }
      st_makevalid: {
        Args: { "": unknown } | { geom: unknown; params: string }
        Returns: unknown
      }
      st_maxdistance: {
        Args: { geom1: unknown; geom2: unknown }
        Returns: number
      }
      st_maximuminscribedcircle: {
        Args: { "": unknown }
        Returns: Record<string, unknown>
      }
      st_memsize: {
        Args: { "": unknown }
        Returns: number
      }
      st_minimumboundingcircle: {
        Args: { inputgeom: unknown; segs_per_quarter?: number }
        Returns: unknown
      }
      st_minimumboundingradius: {
        Args: { "": unknown }
        Returns: Record<string, unknown>
      }
      st_minimumclearance: {
        Args: { "": unknown }
        Returns: number
      }
      st_minimumclearanceline: {
        Args: { "": unknown }
        Returns: unknown
      }
      st_mlinefromtext: {
        Args: { "": string }
        Returns: unknown
      }
      st_mlinefromwkb: {
        Args: { "": string }
        Returns: unknown
      }
      st_mpointfromtext: {
        Args: { "": string }
        Returns: unknown
      }
      st_mpointfromwkb: {
        Args: { "": string }
        Returns: unknown
      }
      st_mpolyfromtext: {
        Args: { "": string }
        Returns: unknown
      }
      st_mpolyfromwkb: {
        Args: { "": string }
        Returns: unknown
      }
      st_multi: {
        Args: { "": unknown }
        Returns: unknown
      }
      st_multilinefromwkb: {
        Args: { "": string }
        Returns: unknown
      }
      st_multilinestringfromtext: {
        Args: { "": string }
        Returns: unknown
      }
      st_multipointfromtext: {
        Args: { "": string }
        Returns: unknown
      }
      st_multipointfromwkb: {
        Args: { "": string }
        Returns: unknown
      }
      st_multipolyfromwkb: {
        Args: { "": string }
        Returns: unknown
      }
      st_multipolygonfromtext: {
        Args: { "": string }
        Returns: unknown
      }
      st_ndims: {
        Args: { "": unknown }
        Returns: number
      }
      st_node: {
        Args: { g: unknown }
        Returns: unknown
      }
      st_normalize: {
        Args: { geom: unknown }
        Returns: unknown
      }
      st_npoints: {
        Args: { "": unknown }
        Returns: number
      }
      st_nrings: {
        Args: { "": unknown }
        Returns: number
      }
      st_numgeometries: {
        Args: { "": unknown }
        Returns: number
      }
      st_numinteriorring: {
        Args: { "": unknown }
        Returns: number
      }
      st_numinteriorrings: {
        Args: { "": unknown }
        Returns: number
      }
      st_numpatches: {
        Args: { "": unknown }
        Returns: number
      }
      st_numpoints: {
        Args: { "": unknown }
        Returns: number
      }
      st_offsetcurve: {
        Args: { distance: number; line: unknown; params?: string }
        Returns: unknown
      }
      st_orderingequals: {
        Args: { geom1: unknown; geom2: unknown }
        Returns: boolean
      }
      st_orientedenvelope: {
        Args: { "": unknown }
        Returns: unknown
      }
      st_overlaps: {
        Args: { geom1: unknown; geom2: unknown }
        Returns: boolean
      }
      st_perimeter: {
        Args: { "": unknown } | { geog: unknown; use_spheroid?: boolean }
        Returns: number
      }
      st_perimeter2d: {
        Args: { "": unknown }
        Returns: number
      }
      st_pointfromtext: {
        Args: { "": string }
        Returns: unknown
      }
      st_pointfromwkb: {
        Args: { "": string }
        Returns: unknown
      }
      st_pointm: {
        Args: {
          mcoordinate: number
          srid?: number
          xcoordinate: number
          ycoordinate: number
        }
        Returns: unknown
      }
      st_pointonsurface: {
        Args: { "": unknown }
        Returns: unknown
      }
      st_points: {
        Args: { "": unknown }
        Returns: unknown
      }
      st_pointz: {
        Args: {
          srid?: number
          xcoordinate: number
          ycoordinate: number
          zcoordinate: number
        }
        Returns: unknown
      }
      st_pointzm: {
        Args: {
          mcoordinate: number
          srid?: number
          xcoordinate: number
          ycoordinate: number
          zcoordinate: number
        }
        Returns: unknown
      }
      st_polyfromtext: {
        Args: { "": string }
        Returns: unknown
      }
      st_polyfromwkb: {
        Args: { "": string }
        Returns: unknown
      }
      st_polygonfromtext: {
        Args: { "": string }
        Returns: unknown
      }
      st_polygonfromwkb: {
        Args: { "": string }
        Returns: unknown
      }
      st_polygonize: {
        Args: { "": unknown[] }
        Returns: unknown
      }
      st_project: {
        Args: { azimuth: number; distance: number; geog: unknown }
        Returns: unknown
      }
      st_quantizecoordinates: {
        Args: {
          g: unknown
          prec_m?: number
          prec_x: number
          prec_y?: number
          prec_z?: number
        }
        Returns: unknown
      }
      st_reduceprecision: {
        Args: { geom: unknown; gridsize: number }
        Returns: unknown
      }
      st_relate: {
        Args: { geom1: unknown; geom2: unknown }
        Returns: string
      }
      st_removerepeatedpoints: {
        Args: { geom: unknown; tolerance?: number }
        Returns: unknown
      }
      st_reverse: {
        Args: { "": unknown }
        Returns: unknown
      }
      st_segmentize: {
        Args: { geog: unknown; max_segment_length: number }
        Returns: unknown
      }
      st_setsrid: {
        Args: { geog: unknown; srid: number } | { geom: unknown; srid: number }
        Returns: unknown
      }
      st_sharedpaths: {
        Args: { geom1: unknown; geom2: unknown }
        Returns: unknown
      }
      st_shiftlongitude: {
        Args: { "": unknown }
        Returns: unknown
      }
      st_shortestline: {
        Args: { geom1: unknown; geom2: unknown }
        Returns: unknown
      }
      st_simplifypolygonhull: {
        Args: { geom: unknown; is_outer?: boolean; vertex_fraction: number }
        Returns: unknown
      }
      st_split: {
        Args: { geom1: unknown; geom2: unknown }
        Returns: unknown
      }
      st_square: {
        Args: { cell_i: number; cell_j: number; origin?: unknown; size: number }
        Returns: unknown
      }
      st_squaregrid: {
        Args: { bounds: unknown; size: number }
        Returns: Record<string, unknown>[]
      }
      st_srid: {
        Args: { geog: unknown } | { geom: unknown }
        Returns: number
      }
      st_startpoint: {
        Args: { "": unknown }
        Returns: unknown
      }
      st_subdivide: {
        Args: { geom: unknown; gridsize?: number; maxvertices?: number }
        Returns: unknown[]
      }
      st_summary: {
        Args: { "": unknown } | { "": unknown }
        Returns: string
      }
      st_swapordinates: {
        Args: { geom: unknown; ords: unknown }
        Returns: unknown
      }
      st_symdifference: {
        Args: { geom1: unknown; geom2: unknown; gridsize?: number }
        Returns: unknown
      }
      st_symmetricdifference: {
        Args: { geom1: unknown; geom2: unknown }
        Returns: unknown
      }
      st_tileenvelope: {
        Args: {
          bounds?: unknown
          margin?: number
          x: number
          y: number
          zoom: number
        }
        Returns: unknown
      }
      st_touches: {
        Args: { geom1: unknown; geom2: unknown }
        Returns: boolean
      }
      st_transform: {
        Args:
          | { from_proj: string; geom: unknown; to_proj: string }
          | { from_proj: string; geom: unknown; to_srid: number }
          | { geom: unknown; to_proj: string }
        Returns: unknown
      }
      st_triangulatepolygon: {
        Args: { g1: unknown }
        Returns: unknown
      }
      st_union: {
        Args:
          | { "": unknown[] }
          | { geom1: unknown; geom2: unknown }
          | { geom1: unknown; geom2: unknown; gridsize: number }
        Returns: unknown
      }
      st_voronoilines: {
        Args: { extend_to?: unknown; g1: unknown; tolerance?: number }
        Returns: unknown
      }
      st_voronoipolygons: {
        Args: { extend_to?: unknown; g1: unknown; tolerance?: number }
        Returns: unknown
      }
      st_within: {
        Args: { geom1: unknown; geom2: unknown }
        Returns: boolean
      }
      st_wkbtosql: {
        Args: { wkb: string }
        Returns: unknown
      }
      st_wkttosql: {
        Args: { "": string }
        Returns: unknown
      }
      st_wrapx: {
        Args: { geom: unknown; move: number; wrap: number }
        Returns: unknown
      }
      st_x: {
        Args: { "": unknown }
        Returns: number
      }
      st_xmax: {
        Args: { "": unknown }
        Returns: number
      }
      st_xmin: {
        Args: { "": unknown }
        Returns: number
      }
      st_y: {
        Args: { "": unknown }
        Returns: number
      }
      st_ymax: {
        Args: { "": unknown }
        Returns: number
      }
      st_ymin: {
        Args: { "": unknown }
        Returns: number
      }
      st_z: {
        Args: { "": unknown }
        Returns: number
      }
      st_zmax: {
        Args: { "": unknown }
        Returns: number
      }
      st_zmflag: {
        Args: { "": unknown }
        Returns: number
      }
      st_zmin: {
        Args: { "": unknown }
        Returns: number
      }
      text: {
        Args: { "": unknown }
        Returns: string
      }
      unlockrows: {
        Args: { "": string }
        Returns: number
      }
      update_application_score: {
        Args: { p_application_id: string }
        Returns: undefined
      }
      updategeometrysrid: {
        Args: {
          catalogn_name: string
          column_name: string
          new_srid_in: number
          schema_name: string
          table_name: string
        }
        Returns: string
      }
    }
    Enums: {
      application_status: "pending" | "approved" | "rejected" | "withdrawn"
      business_invite_status: "pending" | "accepted" | "declined" | "expired"
      business_member_role: "owner" | "admin" | "member"
      business_member_status: "pending" | "accepted" | "declined"
      cert_media_type: "logo" | "image" | "video" | "document" | "evidence"
      certification_challenge_status: "active" | "completed" | "failed"
      collaboration_request_status: "pending" | "approved" | "rejected"
      community_access_type:
        | "open"
        | "application_required"
        | "invite_only"
        | "closed"
      community_member_role: "member" | "moderator" | "admin" | "founder"
      decision_status: "proposed" | "accepted" | "rejected" | "deprecated"
      manifest_metric:
        | "water"
        | "air"
        | "cities"
        | "fair_trade"
        | "circular_economy"
      roadmap_priority: "low" | "medium" | "high"
      roadmap_status: "planned" | "in_progress" | "done" | "blocked"
      user_role: "user" | "admin" | "moderator"
      user_tier: "free" | "pro" | "premium"
    }
    CompositeTypes: {
      geometry_dump: {
        path: number[] | null
        geom: unknown | null
      }
      valid_detail: {
        valid: boolean | null
        reason: string | null
        location: unknown | null
      }
    }
  }
}

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] &
        DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] &
        DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R
      }
      ? R
      : never
    : never

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I
      }
      ? I
      : never
    : never

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U
      }
      ? U
      : never
    : never

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema["Enums"]
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  public: {
    Enums: {
      application_status: ["pending", "approved", "rejected", "withdrawn"],
      business_invite_status: ["pending", "accepted", "declined", "expired"],
      business_member_role: ["owner", "admin", "member"],
      business_member_status: ["pending", "accepted", "declined"],
      cert_media_type: ["logo", "image", "video", "document", "evidence"],
      certification_challenge_status: ["active", "completed", "failed"],
      collaboration_request_status: ["pending", "approved", "rejected"],
      community_access_type: [
        "open",
        "application_required",
        "invite_only",
        "closed",
      ],
      community_member_role: ["member", "moderator", "admin", "founder"],
      decision_status: ["proposed", "accepted", "rejected", "deprecated"],
      manifest_metric: [
        "water",
        "air",
        "cities",
        "fair_trade",
        "circular_economy",
      ],
      roadmap_priority: ["low", "medium", "high"],
      roadmap_status: ["planned", "in_progress", "done", "blocked"],
      user_role: ["user", "admin", "moderator"],
      user_tier: ["free", "pro", "premium"],
    },
  },
} as const
