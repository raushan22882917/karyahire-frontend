export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  // Allows to automatically instanciate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: "12.2.3 (519615d)"
  }
  public: {
    Tables: {
      application_messages: {
        Row: {
          application_id: string
          id: string
          is_read: boolean
          message: string
          sender_id: string
          sent_at: string
        }
        Insert: {
          application_id: string
          id?: string
          is_read?: boolean
          message: string
          sender_id: string
          sent_at?: string
        }
        Update: {
          application_id?: string
          id?: string
          is_read?: boolean
          message?: string
          sender_id?: string
          sent_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "application_messages_application_id_fkey"
            columns: ["application_id"]
            isOneToOne: false
            referencedRelation: "applications"
            referencedColumns: ["id"]
          },
        ]
      }
      applications: {
        Row: {
          applied_at: string | null
          cover_letter: string | null
          id: string
          job_id: string | null
          skill_match_percentage: number | null
          status: string | null
          user_id: string | null
        }
        Insert: {
          applied_at?: string | null
          cover_letter?: string | null
          id?: string
          job_id?: string | null
          skill_match_percentage?: number | null
          status?: string | null
          user_id?: string | null
        }
        Update: {
          applied_at?: string | null
          cover_letter?: string | null
          id?: string
          job_id?: string | null
          skill_match_percentage?: number | null
          status?: string | null
          user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "applications_job_id_fkey"
            columns: ["job_id"]
            isOneToOne: false
            referencedRelation: "jobs"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "applications_user_id_profiles_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      assessment_sends: {
        Row: {
          id: string
          job_id: string
          send_status: string
          sent_at: string | null
          test_id: string
          user_id: string
        }
        Insert: {
          id?: string
          job_id: string
          send_status?: string
          sent_at?: string | null
          test_id: string
          user_id: string
        }
        Update: {
          id?: string
          job_id?: string
          send_status?: string
          sent_at?: string | null
          test_id?: string
          user_id?: string
        }
        Relationships: []
      }
      companies: {
        Row: {
          company_type: string | null
          created_at: string | null
          description: string | null
          id: string
          location: string | null
          logo_url: string | null
          name: string
          website: string | null
        }
        Insert: {
          company_type?: string | null
          created_at?: string | null
          description?: string | null
          id?: string
          location?: string | null
          logo_url?: string | null
          name: string
          website?: string | null
        }
        Update: {
          company_type?: string | null
          created_at?: string | null
          description?: string | null
          id?: string
          location?: string | null
          logo_url?: string | null
          name?: string
          website?: string | null
        }
        Relationships: []
      }
      company_questions: {
        Row: {
          company_name: string
          created_at: string
          difficulty_level: string
          file_name: string | null
          file_size: number | null
          file_type: string | null
          file_url: string | null
          id: string
          interview_round: string | null
          position: string
          question_text: string | null
          question_type: string
          tags: string[] | null
          updated_at: string
          user_id: string
        }
        Insert: {
          company_name: string
          created_at?: string
          difficulty_level?: string
          file_name?: string | null
          file_size?: number | null
          file_type?: string | null
          file_url?: string | null
          id?: string
          interview_round?: string | null
          position: string
          question_text?: string | null
          question_type?: string
          tags?: string[] | null
          updated_at?: string
          user_id: string
        }
        Update: {
          company_name?: string
          created_at?: string
          difficulty_level?: string
          file_name?: string | null
          file_size?: number | null
          file_type?: string | null
          file_url?: string | null
          id?: string
          interview_round?: string | null
          position?: string
          question_text?: string | null
          question_type?: string
          tags?: string[] | null
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      contacts: {
        Row: {
          created_at: string
          email: string
          id: string
          message: string
          name: string
          phone: string | null
          status: string
          subject: string | null
          updated_at: string
        }
        Insert: {
          created_at?: string
          email: string
          id?: string
          message: string
          name: string
          phone?: string | null
          status?: string
          subject?: string | null
          updated_at?: string
        }
        Update: {
          created_at?: string
          email?: string
          id?: string
          message?: string
          name?: string
          phone?: string | null
          status?: string
          subject?: string | null
          updated_at?: string
        }
        Relationships: []
      }
      govt_research_jobs: {
        Row: {
          benefits: string | null
          company: string | null
          company_id: string | null
          created_at: string | null
          deadline: string | null
          description: string | null
          education_required: string | null
          experience_level: string | null
          external_url: string | null
          id: string
          is_active: boolean | null
          job_type: string
          location: string | null
          position: string | null
          posted_date: string | null
          recruiter_id: string | null
          requirements: string | null
          salary_max: number | null
          salary_min: number | null
          salary_type: string | null
          skills_required: string[] | null
          title: string
        }
        Insert: {
          benefits?: string | null
          company?: string | null
          company_id?: string | null
          created_at?: string | null
          deadline?: string | null
          description?: string | null
          education_required?: string | null
          experience_level?: string | null
          external_url?: string | null
          id?: string
          is_active?: boolean | null
          job_type: string
          location?: string | null
          position?: string | null
          posted_date?: string | null
          recruiter_id?: string | null
          requirements?: string | null
          salary_max?: number | null
          salary_min?: number | null
          salary_type?: string | null
          skills_required?: string[] | null
          title: string
        }
        Update: {
          benefits?: string | null
          company?: string | null
          company_id?: string | null
          created_at?: string | null
          deadline?: string | null
          description?: string | null
          education_required?: string | null
          experience_level?: string | null
          external_url?: string | null
          id?: string
          is_active?: boolean | null
          job_type?: string
          location?: string | null
          position?: string | null
          posted_date?: string | null
          recruiter_id?: string | null
          requirements?: string | null
          salary_max?: number | null
          salary_min?: number | null
          salary_type?: string | null
          skills_required?: string[] | null
          title?: string
        }
        Relationships: [
          {
            foreignKeyName: "govt_research_jobs_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "companies"
            referencedColumns: ["id"]
          },
        ]
      }
      internship: {
        Row: {
          benefits: string | null
          company: string | null
          company_id: string | null
          created_at: string | null
          deadline: string | null
          description: string | null
          education_required: string | null
          experience_level: string | null
          external_url: string | null
          id: string
          is_active: boolean | null
          job_type: string
          location: string | null
          position: string | null
          posted_date: string | null
          recruiter_id: string | null
          requirements: string | null
          salary_max: number | null
          salary_min: number | null
          salary_type: string | null
          skills_required: string[] | null
          title: string
        }
        Insert: {
          benefits?: string | null
          company?: string | null
          company_id?: string | null
          created_at?: string | null
          deadline?: string | null
          description?: string | null
          education_required?: string | null
          experience_level?: string | null
          external_url?: string | null
          id?: string
          is_active?: boolean | null
          job_type: string
          location?: string | null
          position?: string | null
          posted_date?: string | null
          recruiter_id?: string | null
          requirements?: string | null
          salary_max?: number | null
          salary_min?: number | null
          salary_type?: string | null
          skills_required?: string[] | null
          title: string
        }
        Update: {
          benefits?: string | null
          company?: string | null
          company_id?: string | null
          created_at?: string | null
          deadline?: string | null
          description?: string | null
          education_required?: string | null
          experience_level?: string | null
          external_url?: string | null
          id?: string
          is_active?: boolean | null
          job_type?: string
          location?: string | null
          position?: string | null
          posted_date?: string | null
          recruiter_id?: string | null
          requirements?: string | null
          salary_max?: number | null
          salary_min?: number | null
          salary_type?: string | null
          skills_required?: string[] | null
          title?: string
        }
        Relationships: [
          {
            foreignKeyName: "jobs_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "companies"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "jobs_recruiter_id_fkey"
            columns: ["recruiter_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      jobs: {
        Row: {
          benefits: string | null
          company: string | null
          company_id: string | null
          created_at: string | null
          deadline: string | null
          description: string | null
          education_required: string | null
          experience_level: string | null
          external_url: string | null
          id: string
          is_active: boolean | null
          job_type: string
          location: string | null
          position: string | null
          posted_date: string | null
          recruiter_id: string | null
          requirements: string | null
          salary_max: number | null
          salary_min: number | null
          salary_type: string | null
          skills_required: string[] | null
          title: string
        }
        Insert: {
          benefits?: string | null
          company?: string | null
          company_id?: string | null
          created_at?: string | null
          deadline?: string | null
          description?: string | null
          education_required?: string | null
          experience_level?: string | null
          external_url?: string | null
          id?: string
          is_active?: boolean | null
          job_type: string
          location?: string | null
          position?: string | null
          posted_date?: string | null
          recruiter_id?: string | null
          requirements?: string | null
          salary_max?: number | null
          salary_min?: number | null
          salary_type?: string | null
          skills_required?: string[] | null
          title: string
        }
        Update: {
          benefits?: string | null
          company?: string | null
          company_id?: string | null
          created_at?: string | null
          deadline?: string | null
          description?: string | null
          education_required?: string | null
          experience_level?: string | null
          external_url?: string | null
          id?: string
          is_active?: boolean | null
          job_type?: string
          location?: string | null
          position?: string | null
          posted_date?: string | null
          recruiter_id?: string | null
          requirements?: string | null
          salary_max?: number | null
          salary_min?: number | null
          salary_type?: string | null
          skills_required?: string[] | null
          title?: string
        }
        Relationships: [
          {
            foreignKeyName: "jobs_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "companies"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "jobs_recruiter_id_fkey"
            columns: ["recruiter_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      news: {
        Row: {
          category: string
          created_at: string | null
          description: string
          id: string
          image_url: string | null
          published_at: string
          source: string
          tags: Json
          title: string
          url: string
        }
        Insert: {
          category: string
          created_at?: string | null
          description: string
          id?: string
          image_url?: string | null
          published_at: string
          source: string
          tags: Json
          title: string
          url: string
        }
        Update: {
          category?: string
          created_at?: string | null
          description?: string
          id?: string
          image_url?: string | null
          published_at?: string
          source?: string
          tags?: Json
          title?: string
          url?: string
        }
        Relationships: []
      }
      profiles: {
        Row: {
          avatar_url: string | null
          college_name: string | null
          company_logo: string | null
          company_name: string | null
          company_website: string | null
          created_at: string | null
          date_of_birth: string | null
          email: string | null
          full_name: string | null
          gender: string | null
          id: string
          location: Json | null
          phone_number: string | null
          profile_data: Json | null
          role: string | null
          updated_at: string | null
          user_type: string | null
        }
        Insert: {
          avatar_url?: string | null
          college_name?: string | null
          company_logo?: string | null
          company_name?: string | null
          company_website?: string | null
          created_at?: string | null
          date_of_birth?: string | null
          email?: string | null
          full_name?: string | null
          gender?: string | null
          id: string
          location?: Json | null
          phone_number?: string | null
          profile_data?: Json | null
          role?: string | null
          updated_at?: string | null
          user_type?: string | null
        }
        Update: {
          avatar_url?: string | null
          college_name?: string | null
          company_logo?: string | null
          company_name?: string | null
          company_website?: string | null
          created_at?: string | null
          date_of_birth?: string | null
          email?: string | null
          full_name?: string | null
          gender?: string | null
          id?: string
          location?: Json | null
          phone_number?: string | null
          profile_data?: Json | null
          role?: string | null
          updated_at?: string | null
          user_type?: string | null
        }
        Relationships: []
      }
      question_likes: {
        Row: {
          created_at: string
          id: string
          like_type: string
          question_id: string
          updated_at: string
          user_id: string
        }
        Insert: {
          created_at?: string
          id?: string
          like_type: string
          question_id: string
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          like_type?: string
          question_id?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "question_likes_question_id_fkey"
            columns: ["question_id"]
            isOneToOne: false
            referencedRelation: "company_questions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "question_likes_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      recruiter_candidate_messages: {
        Row: {
          candidate_id: string | null
          content: string
          created_at: string | null
          file_name: string | null
          id: string
          is_read: boolean | null
          job_id: string | null
          message_type: string
          recruiter_id: string | null
          sender_id: string | null
        }
        Insert: {
          candidate_id?: string | null
          content: string
          created_at?: string | null
          file_name?: string | null
          id?: string
          is_read?: boolean | null
          job_id?: string | null
          message_type: string
          recruiter_id?: string | null
          sender_id?: string | null
        }
        Update: {
          candidate_id?: string | null
          content?: string
          created_at?: string | null
          file_name?: string | null
          id?: string
          is_read?: boolean | null
          job_id?: string | null
          message_type?: string
          recruiter_id?: string | null
          sender_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "recruiter_candidate_messages_candidate_id_fkey"
            columns: ["candidate_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "recruiter_candidate_messages_job_id_fkey"
            columns: ["job_id"]
            isOneToOne: false
            referencedRelation: "jobs"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "recruiter_candidate_messages_recruiter_id_fkey"
            columns: ["recruiter_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "recruiter_candidate_messages_sender_id_fkey"
            columns: ["sender_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      recruiter_test_questions: {
        Row: {
          created_at: string
          description: string | null
          duration_minutes: number
          end_date: string
          id: string
          is_active: boolean
          job_id: string | null
          max_attempts: number
          passing_score: number
          questions: Json
          recruiter_id: string
          start_date: string
          test_type: string
          title: string
          updated_at: string
        }
        Insert: {
          created_at?: string
          description?: string | null
          duration_minutes?: number
          end_date: string
          id?: string
          is_active?: boolean
          job_id?: string | null
          max_attempts?: number
          passing_score?: number
          questions?: Json
          recruiter_id: string
          start_date: string
          test_type: string
          title: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          description?: string | null
          duration_minutes?: number
          end_date?: string
          id?: string
          is_active?: boolean
          job_id?: string | null
          max_attempts?: number
          passing_score?: number
          questions?: Json
          recruiter_id?: string
          start_date?: string
          test_type?: string
          title?: string
          updated_at?: string
        }
        Relationships: []
      }
      remote: {
        Row: {
          benefits: string | null
          company: string | null
          company_id: string | null
          created_at: string | null
          deadline: string | null
          description: string | null
          education_required: string | null
          experience_level: string | null
          external_url: string | null
          id: string
          is_active: boolean | null
          job_type: string
          location: string | null
          position: string | null
          posted_date: string | null
          recruiter_id: string | null
          requirements: string | null
          salary_max: number | null
          salary_min: number | null
          salary_type: string | null
          skills_required: string[] | null
          title: string
        }
        Insert: {
          benefits?: string | null
          company?: string | null
          company_id?: string | null
          created_at?: string | null
          deadline?: string | null
          description?: string | null
          education_required?: string | null
          experience_level?: string | null
          external_url?: string | null
          id?: string
          is_active?: boolean | null
          job_type: string
          location?: string | null
          position?: string | null
          posted_date?: string | null
          recruiter_id?: string | null
          requirements?: string | null
          salary_max?: number | null
          salary_min?: number | null
          salary_type?: string | null
          skills_required?: string[] | null
          title: string
        }
        Update: {
          benefits?: string | null
          company?: string | null
          company_id?: string | null
          created_at?: string | null
          deadline?: string | null
          description?: string | null
          education_required?: string | null
          experience_level?: string | null
          external_url?: string | null
          id?: string
          is_active?: boolean | null
          job_type?: string
          location?: string | null
          position?: string | null
          posted_date?: string | null
          recruiter_id?: string | null
          requirements?: string | null
          salary_max?: number | null
          salary_min?: number | null
          salary_type?: string | null
          skills_required?: string[] | null
          title?: string
        }
        Relationships: [
          {
            foreignKeyName: "jobs_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "companies"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "jobs_recruiter_id_fkey"
            columns: ["recruiter_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      resume_analyses: {
        Row: {
          analysis_data: Json | null
          analysis_status: string | null
          created_at: string | null
          error_message: string | null
          file_name: string
          file_url: string | null
          id: string
          updated_at: string | null
          user_id: string | null
        }
        Insert: {
          analysis_data?: Json | null
          analysis_status?: string | null
          created_at?: string | null
          error_message?: string | null
          file_name: string
          file_url?: string | null
          id?: string
          updated_at?: string | null
          user_id?: string | null
        }
        Update: {
          analysis_data?: Json | null
          analysis_status?: string | null
          created_at?: string | null
          error_message?: string | null
          file_name?: string
          file_url?: string | null
          id?: string
          updated_at?: string | null
          user_id?: string | null
        }
        Relationships: []
      }
      services: {
        Row: {
          created_at: string
          description: string
          display_order: number | null
          features: Json | null
          icon_name: string | null
          id: string
          is_active: boolean
          price_max: number | null
          price_min: number | null
          short_description: string | null
          title: string
          updated_at: string
        }
        Insert: {
          created_at?: string
          description: string
          display_order?: number | null
          features?: Json | null
          icon_name?: string | null
          id?: string
          is_active?: boolean
          price_max?: number | null
          price_min?: number | null
          short_description?: string | null
          title: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          description?: string
          display_order?: number | null
          features?: Json | null
          icon_name?: string | null
          id?: string
          is_active?: boolean
          price_max?: number | null
          price_min?: number | null
          short_description?: string | null
          title?: string
          updated_at?: string
        }
        Relationships: []
      }
      startup_ai_jobs: {
        Row: {
          benefits: string | null
          company: string | null
          company_id: string | null
          created_at: string | null
          deadline: string | null
          description: string | null
          education_required: string | null
          experience_level: string | null
          external_url: string | null
          id: string
          is_active: boolean | null
          job_type: string
          location: string | null
          position: string | null
          posted_date: string | null
          recruiter_id: string | null
          requirements: string | null
          salary_max: number | null
          salary_min: number | null
          salary_type: string | null
          skills_required: string[] | null
          title: string
        }
        Insert: {
          benefits?: string | null
          company?: string | null
          company_id?: string | null
          created_at?: string | null
          deadline?: string | null
          description?: string | null
          education_required?: string | null
          experience_level?: string | null
          external_url?: string | null
          id?: string
          is_active?: boolean | null
          job_type: string
          location?: string | null
          position?: string | null
          posted_date?: string | null
          recruiter_id?: string | null
          requirements?: string | null
          salary_max?: number | null
          salary_min?: number | null
          salary_type?: string | null
          skills_required?: string[] | null
          title: string
        }
        Update: {
          benefits?: string | null
          company?: string | null
          company_id?: string | null
          created_at?: string | null
          deadline?: string | null
          description?: string | null
          education_required?: string | null
          experience_level?: string | null
          external_url?: string | null
          id?: string
          is_active?: boolean | null
          job_type?: string
          location?: string | null
          position?: string | null
          posted_date?: string | null
          recruiter_id?: string | null
          requirements?: string | null
          salary_max?: number | null
          salary_min?: number | null
          salary_type?: string | null
          skills_required?: string[] | null
          title?: string
        }
        Relationships: [
          {
            foreignKeyName: "startup_ai_jobs_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "companies"
            referencedColumns: ["id"]
          },
        ]
      }
      subscriptions: {
        Row: {
          automapply_enabled: boolean | null
          created_at: string | null
          currency: string | null
          end_date: string
          id: string
          job_posts_limit: number
          job_posts_used: number
          metadata: Json | null
          notes: Json | null
          payment_date: string | null
          payment_status: string
          plan_id: string
          plan_name: string
          price: number
          razorpay_order_id: string | null
          razorpay_payment_id: string | null
          razorpay_signature: string | null
          start_date: string | null
          status: string
          updated_at: string | null
          user_id: string
        }
        Insert: {
          automapply_enabled?: boolean | null
          created_at?: string | null
          currency?: string | null
          end_date: string
          id?: string
          job_posts_limit?: number
          job_posts_used?: number
          metadata?: Json | null
          notes?: Json | null
          payment_date?: string | null
          payment_status?: string
          plan_id: string
          plan_name: string
          price: number
          razorpay_order_id?: string | null
          razorpay_payment_id?: string | null
          razorpay_signature?: string | null
          start_date?: string | null
          status?: string
          updated_at?: string | null
          user_id: string
        }
        Update: {
          automapply_enabled?: boolean | null
          created_at?: string | null
          currency?: string | null
          end_date?: string
          id?: string
          job_posts_limit?: number
          job_posts_used?: number
          metadata?: Json | null
          notes?: Json | null
          payment_date?: string | null
          payment_status?: string
          plan_id?: string
          plan_name?: string
          price?: number
          razorpay_order_id?: string | null
          razorpay_payment_id?: string | null
          razorpay_signature?: string | null
          start_date?: string | null
          status?: string
          updated_at?: string | null
          user_id?: string
        }
        Relationships: []
      }
      team_members: {
        Row: {
          bio: string | null
          created_at: string
          display_order: number | null
          email: string | null
          id: string
          image_url: string | null
          is_active: boolean
          linkedin_url: string | null
          name: string
          phone: string | null
          position: string
          twitter_url: string | null
          updated_at: string
        }
        Insert: {
          bio?: string | null
          created_at?: string
          display_order?: number | null
          email?: string | null
          id?: string
          image_url?: string | null
          is_active?: boolean
          linkedin_url?: string | null
          name: string
          phone?: string | null
          position: string
          twitter_url?: string | null
          updated_at?: string
        }
        Update: {
          bio?: string | null
          created_at?: string
          display_order?: number | null
          email?: string | null
          id?: string
          image_url?: string | null
          is_active?: boolean
          linkedin_url?: string | null
          name?: string
          phone?: string | null
          position?: string
          twitter_url?: string | null
          updated_at?: string
        }
        Relationships: []
      }
      test_answers: {
        Row: {
          answered_at: string | null
          attempt_id: string
          candidate_answer: string | null
          correct_answer: string
          created_at: string
          id: string
          is_correct: boolean | null
          points_earned: number | null
          points_possible: number | null
          question_index: number
          question_text: string
        }
        Insert: {
          answered_at?: string | null
          attempt_id: string
          candidate_answer?: string | null
          correct_answer: string
          created_at?: string
          id?: string
          is_correct?: boolean | null
          points_earned?: number | null
          points_possible?: number | null
          question_index: number
          question_text: string
        }
        Update: {
          answered_at?: string | null
          attempt_id?: string
          candidate_answer?: string | null
          correct_answer?: string
          created_at?: string
          id?: string
          is_correct?: boolean | null
          points_earned?: number | null
          points_possible?: number | null
          question_index?: number
          question_text?: string
        }
        Relationships: [
          {
            foreignKeyName: "test_answers_attempt_id_fkey"
            columns: ["attempt_id"]
            isOneToOne: false
            referencedRelation: "test_attempts"
            referencedColumns: ["id"]
          },
        ]
      }
      test_attempts: {
        Row: {
          candidate_id: string
          completed_at: string | null
          created_at: string
          earned_points: number | null
          id: string
          score: number | null
          started_at: string
          status: string
          test_id: string
          time_taken_minutes: number | null
          total_points: number | null
          updated_at: string
        }
        Insert: {
          candidate_id: string
          completed_at?: string | null
          created_at?: string
          earned_points?: number | null
          id?: string
          score?: number | null
          started_at?: string
          status?: string
          test_id: string
          time_taken_minutes?: number | null
          total_points?: number | null
          updated_at?: string
        }
        Update: {
          candidate_id?: string
          completed_at?: string | null
          created_at?: string
          earned_points?: number | null
          id?: string
          score?: number | null
          started_at?: string
          status?: string
          test_id?: string
          time_taken_minutes?: number | null
          total_points?: number | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "test_attempts_test_id_fkey"
            columns: ["test_id"]
            isOneToOne: false
            referencedRelation: "recruiter_test_questions"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      backfill_companies_from_profiles: {
        Args: Record<PropertyKey, never>
        Returns: undefined
      }
    }
    Enums: {
      user_role: "admin" | "candidate" | "recruiter"
    }
    CompositeTypes: {
      [_ in never]: never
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
      user_role: ["admin", "candidate", "recruiter"],
    },
  },
} as const
