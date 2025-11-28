/*
  # Health Recommendation App Database Schema

  ## Overview
  This migration creates the complete database structure for a comprehensive health recommendation platform
  with user profiles, health tracking, and recommendation history.

  ## New Tables
  
  ### 1. `user_profiles`
  Stores comprehensive user health and medical information
  - `id` (uuid, primary key) - Links to auth.users
  - `full_name` (text) - User's complete name
  - `email` (text) - User's email address
  - `age` (integer) - User's age
  - `gender` (text) - User's gender
  - `weight_kg` (decimal) - Current weight in kilograms
  - `height_cm` (decimal) - Height in centimeters
  - `blood_pressure_systolic` (integer) - Systolic BP reading
  - `blood_pressure_diastolic` (integer) - Diastolic BP reading
  - `has_diabetes` (boolean) - Diabetes status
  - `diabetes_type` (text) - Type of diabetes if applicable
  - `has_heart_condition` (boolean) - Heart condition status
  - `heart_condition_details` (text) - Specific heart conditions
  - `has_hypertension` (boolean) - Hypertension status
  - `has_kidney_disease` (boolean) - Kidney disease status
  - `allergies` (text) - Food and medical allergies
  - `current_medications` (text) - Current medications list
  - `dietary_restrictions` (text) - Dietary restrictions and preferences
  - `activity_level` (text) - Daily activity level
  - `medical_history` (text) - General medical history
  - `created_at` (timestamptz) - Profile creation timestamp
  - `updated_at` (timestamptz) - Last update timestamp

  ### 2. `weight_progress`
  Tracks weekly weight measurements for progress monitoring
  - `id` (uuid, primary key)
  - `user_id` (uuid, foreign key) - References user_profiles
  - `weight_kg` (decimal) - Weight measurement
  - `recorded_at` (timestamptz) - Measurement date
  - `notes` (text) - Optional notes

  ### 3. `diet_plans`
  Stores generated personalized diet plans
  - `id` (uuid, primary key)
  - `user_id` (uuid, foreign key) - References user_profiles
  - `goal` (text) - Weight gain/loss goal
  - `duration_days` (integer) - Plan duration (7/15/20 days)
  - `current_weight` (decimal) - Starting weight
  - `target_weight` (decimal) - Goal weight
  - `workout_routine` (text) - Exercise routine description
  - `activity_level` (text) - Activity level
  - `plan_data` (jsonb) - Complete diet plan structure
  - `created_at` (timestamptz) - Plan creation date

  ### 4. `recipe_searches`
  Logs recipe recommendation searches
  - `id` (uuid, primary key)
  - `user_id` (uuid, foreign key) - References user_profiles
  - `ingredients` (text[]) - Array of ingredients searched
  - `results` (jsonb) - Recipe recommendations returned
  - `created_at` (timestamptz) - Search timestamp

  ### 5. `lab_reports`
  Stores uploaded lab reports and analysis
  - `id` (uuid, primary key)
  - `user_id` (uuid, foreign key) - References user_profiles
  - `report_name` (text) - Report filename
  - `report_url` (text) - Storage URL for the report
  - `analysis_results` (jsonb) - Analyzed data and recommendations
  - `uploaded_at` (timestamptz) - Upload timestamp

  ### 6. `chat_conversations`
  Stores AI medical chatbot conversations
  - `id` (uuid, primary key)
  - `user_id` (uuid, foreign key) - References user_profiles
  - `messages` (jsonb) - Array of chat messages
  - `created_at` (timestamptz) - Conversation start time
  - `updated_at` (timestamptz) - Last message time

  ## Security
  
  All tables have RLS enabled with policies that ensure:
  - Users can only access their own data
  - All operations require authentication
  - Proper ownership checks on all CRUD operations

  ## Important Notes
  
  1. All personal health data is protected by Row Level Security
  2. JSONB fields allow flexible storage of complex data structures
  3. Timestamps enable progress tracking and historical analysis
  4. Foreign key constraints maintain data integrity
*/

-- Create user_profiles table
CREATE TABLE IF NOT EXISTS user_profiles (
  id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name text NOT NULL DEFAULT '',
  email text NOT NULL DEFAULT '',
  age integer CHECK (age > 0 AND age < 150),
  gender text DEFAULT '',
  weight_kg decimal(5,2) CHECK (weight_kg > 0),
  height_cm decimal(5,2) CHECK (height_cm > 0),
  blood_pressure_systolic integer CHECK (blood_pressure_systolic > 0),
  blood_pressure_diastolic integer CHECK (blood_pressure_diastolic > 0),
  has_diabetes boolean DEFAULT false,
  diabetes_type text DEFAULT '',
  has_heart_condition boolean DEFAULT false,
  heart_condition_details text DEFAULT '',
  has_hypertension boolean DEFAULT false,
  has_kidney_disease boolean DEFAULT false,
  allergies text DEFAULT '',
  current_medications text DEFAULT '',
  dietary_restrictions text DEFAULT '',
  activity_level text DEFAULT 'moderate',
  medical_history text DEFAULT '',
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Create weight_progress table
CREATE TABLE IF NOT EXISTS weight_progress (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES user_profiles(id) ON DELETE CASCADE,
  weight_kg decimal(5,2) NOT NULL CHECK (weight_kg > 0),
  recorded_at timestamptz DEFAULT now(),
  notes text DEFAULT '',
  created_at timestamptz DEFAULT now()
);

-- Create diet_plans table
CREATE TABLE IF NOT EXISTS diet_plans (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES user_profiles(id) ON DELETE CASCADE,
  goal text NOT NULL,
  duration_days integer NOT NULL CHECK (duration_days IN (7, 15, 20)),
  current_weight decimal(5,2) NOT NULL,
  target_weight decimal(5,2) NOT NULL,
  workout_routine text DEFAULT '',
  activity_level text DEFAULT 'moderate',
  plan_data jsonb DEFAULT '[]'::jsonb,
  created_at timestamptz DEFAULT now()
);

-- Create recipe_searches table
CREATE TABLE IF NOT EXISTS recipe_searches (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES user_profiles(id) ON DELETE CASCADE,
  ingredients text[] NOT NULL,
  results jsonb DEFAULT '[]'::jsonb,
  created_at timestamptz DEFAULT now()
);

-- Create lab_reports table
CREATE TABLE IF NOT EXISTS lab_reports (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES user_profiles(id) ON DELETE CASCADE,
  report_name text NOT NULL,
  report_url text DEFAULT '',
  analysis_results jsonb DEFAULT '{}'::jsonb,
  uploaded_at timestamptz DEFAULT now()
);

-- Create chat_conversations table
CREATE TABLE IF NOT EXISTS chat_conversations (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES user_profiles(id) ON DELETE CASCADE,
  messages jsonb DEFAULT '[]'::jsonb,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Enable RLS on all tables
ALTER TABLE user_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE weight_progress ENABLE ROW LEVEL SECURITY;
ALTER TABLE diet_plans ENABLE ROW LEVEL SECURITY;
ALTER TABLE recipe_searches ENABLE ROW LEVEL SECURITY;
ALTER TABLE lab_reports ENABLE ROW LEVEL SECURITY;
ALTER TABLE chat_conversations ENABLE ROW LEVEL SECURITY;

-- RLS Policies for user_profiles
CREATE POLICY "Users can view own profile"
  ON user_profiles FOR SELECT
  TO authenticated
  USING (auth.uid() = id);

CREATE POLICY "Users can insert own profile"
  ON user_profiles FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = id);

CREATE POLICY "Users can update own profile"
  ON user_profiles FOR UPDATE
  TO authenticated
  USING (auth.uid() = id)
  WITH CHECK (auth.uid() = id);

-- RLS Policies for weight_progress
CREATE POLICY "Users can view own weight progress"
  ON weight_progress FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own weight progress"
  ON weight_progress FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own weight progress"
  ON weight_progress FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete own weight progress"
  ON weight_progress FOR DELETE
  TO authenticated
  USING (auth.uid() = user_id);

-- RLS Policies for diet_plans
CREATE POLICY "Users can view own diet plans"
  ON diet_plans FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own diet plans"
  ON diet_plans FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own diet plans"
  ON diet_plans FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete own diet plans"
  ON diet_plans FOR DELETE
  TO authenticated
  USING (auth.uid() = user_id);

-- RLS Policies for recipe_searches
CREATE POLICY "Users can view own recipe searches"
  ON recipe_searches FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own recipe searches"
  ON recipe_searches FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

-- RLS Policies for lab_reports
CREATE POLICY "Users can view own lab reports"
  ON lab_reports FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own lab reports"
  ON lab_reports FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete own lab reports"
  ON lab_reports FOR DELETE
  TO authenticated
  USING (auth.uid() = user_id);

-- RLS Policies for chat_conversations
CREATE POLICY "Users can view own chat conversations"
  ON chat_conversations FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own chat conversations"
  ON chat_conversations FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own chat conversations"
  ON chat_conversations FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

-- Create indexes for better query performance
CREATE INDEX IF NOT EXISTS idx_weight_progress_user_id ON weight_progress(user_id);
CREATE INDEX IF NOT EXISTS idx_weight_progress_recorded_at ON weight_progress(recorded_at);
CREATE INDEX IF NOT EXISTS idx_diet_plans_user_id ON diet_plans(user_id);
CREATE INDEX IF NOT EXISTS idx_recipe_searches_user_id ON recipe_searches(user_id);
CREATE INDEX IF NOT EXISTS idx_lab_reports_user_id ON lab_reports(user_id);
CREATE INDEX IF NOT EXISTS idx_chat_conversations_user_id ON chat_conversations(user_id);