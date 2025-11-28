import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

export interface UserProfile {
  id: string;
  full_name: string;
  email: string;
  age?: number;
  gender?: string;
  weight_kg?: number;
  height_cm?: number;
  blood_pressure_systolic?: number;
  blood_pressure_diastolic?: number;
  has_diabetes: boolean;
  diabetes_type?: string;
  has_heart_condition: boolean;
  heart_condition_details?: string;
  has_hypertension: boolean;
  has_kidney_disease: boolean;
  allergies?: string;
  current_medications?: string;
  dietary_restrictions?: string;
  activity_level: string;
  medical_history?: string;
  created_at: string;
  updated_at: string;
}

export interface WeightProgress {
  id: string;
  user_id: string;
  weight_kg: number;
  recorded_at: string;
  notes?: string;
}

export interface DietPlan {
  id: string;
  user_id: string;
  goal: string;
  duration_days: number;
  current_weight: number;
  target_weight: number;
  workout_routine: string;
  activity_level: string;
  plan_data: any;
  created_at: string;
}
