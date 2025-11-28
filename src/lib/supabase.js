import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

/**
 * @typedef {Object} UserProfile
 * @property {string} id
 * @property {string} full_name
 * @property {string} email
 * @property {number} [age]
 * @property {string} [gender]
 * @property {number} [weight_kg]
 * @property {number} [height_cm]
 * @property {number} [blood_pressure_systolic]
 * @property {number} [blood_pressure_diastolic]
 * @property {boolean} has_diabetes
 * @property {string} [diabetes_type]
 * @property {boolean} has_heart_condition
 * @property {string} [heart_condition_details]
 * @property {boolean} has_hypertension
 * @property {boolean} has_kidney_disease
 * @property {string} [allergies]
 * @property {string} [current_medications]
 * @property {string} [dietary_restrictions]
 * @property {string} activity_level
 * @property {string} [medical_history]
 * @property {string} created_at
 * @property {string} updated_at
 */

/**
 * @typedef {Object} WeightProgress
 * @property {string} id
 * @property {string} user_id
 * @property {number} weight_kg
 * @property {string} recorded_at
 * @property {string} [notes]
 */

/**
 * @typedef {Object} DietPlan
 * @property {string} id
 * @property {string} user_id
 * @property {string} goal
 * @property {number} duration_days
 * @property {number} current_weight
 * @property {number} target_weight
 * @property {string} workout_routine
 * @property {string} activity_level
 * @property {*} plan_data
 * @property {string} created_at
 */
