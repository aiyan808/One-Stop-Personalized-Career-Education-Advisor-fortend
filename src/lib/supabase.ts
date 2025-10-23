import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL || 'https://placeholder.supabase.co';
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY || 'placeholder-key';

// Create Supabase client with fallback values
export const supabase = createClient(supabaseUrl, supabaseAnonKey);

// Check if we're using placeholder values
export const isSupabaseConfigured = () => {
  return supabaseUrl !== 'https://placeholder.supabase.co' && supabaseAnonKey !== 'placeholder-key';
};

export type Profile = {
  id: string;
  user_type: 'student' | 'parent';
  full_name: string;
  email: string;
  phone?: string;
  education_level?: string;
  stream?: string;
  interests?: string[];
  location?: string;
  created_at: string;
  updated_at: string;
};

export type Course = {
  id: string;
  title: string;
  category: string;
  duration_years: number;
  eligibility: Record<string, any>;
  description: string;
  skills_required: string[];
  average_fees: number;
  popularity_score: number;
};

export type College = {
  id: string;
  name: string;
  type: 'government' | 'private' | 'deemed';
  location: string;
  state: string;
  affiliation?: string;
  rating?: number;
  website?: string;
  contact_info?: Record<string, any>;
  facilities?: string[];
};

export type CareerPath = {
  id: string;
  title: string;
  category: string;
  description: string;
  related_courses: string[];
  required_skills: string[];
  avg_salary_range: { min: number; max: number };
  job_growth_rate: number;
  demand_trend: 'high' | 'medium' | 'low';
  future_outlook: string;
};

export type Resource = {
  id: string;
  title: string;
  type: 'ebook' | 'video' | 'article' | 'course' | 'tool';
  category: string;
  description: string;
  url: string;
  is_free: boolean;
  tags: string[];
};

export type Scholarship = {
  id: string;
  name: string;
  provider: string;
  amount: number;
  eligibility: Record<string, any>;
  deadline?: string;
  application_url?: string;
  description: string;
};
