export interface User {
  id: string;
  username: string;
  email: string;
  role: "user" | "admin";
  is_active: boolean;
  is_verified: boolean;
  first_name: string;
  last_name: string;
  avatar_url: string;
  prediction_count: number;
  last_login: string | null;
  created_at: string;
  updated_at?: string;
}

export interface RiskIndicator {
  category: string;
  message: string;
  severity: "low" | "medium" | "high";
}

export interface Prediction {
  id: string;
  user_id?: string;
  job_title: string;
  company_name: string;
  company_profile?: string;
  job_description?: string;
  requirements?: string;
  benefits?: string;
  employment_type?: string;
  industry?: string;
  function?: string;
  salary_range?: string;
  location?: string;
  company_website?: string;
  company_email?: string;
  telecommuting?: boolean;
  prediction_label: "real" | "fake";
  confidence_score: number;
  risk_level: "low" | "medium" | "high";
  risk_percentage: number;
  suspicious_keywords: string[];
  risk_indicators: RiskIndicator[];
  model_used: string;
  processing_time_ms: number;
  source: string;
  file_name?: string;
  safety_tips?: string[];
  fake_probability?: number;
  real_probability?: number;
  created_at: string;
}

export interface PredictionSummary {
  id: string;
  job_title: string;
  company_name: string;
  prediction_label: "real" | "fake";
  confidence_score: number;
  risk_level: "low" | "medium" | "high";
  risk_percentage: number;
  industry?: string;
  created_at: string;
}

export interface DashboardStats {
  total_predictions: number;
  fake_jobs: number;
  real_jobs: number;
  total_users: number;
  fake_percentage: number;
  real_percentage: number;
  model_accuracy: number;
}

export interface TrendDataPoint {
  date?: string;
  month?: string;
  total: number;
  fake: number;
  real: number;
}

export interface ModelPerformance {
  id: string;
  model_name: string;
  version: string;
  is_active: boolean;
  accuracy: number;
  precision: number;
  recall: number;
  f1_score: number;
  roc_auc: number;
  cross_val_mean: number;
  cross_val_std: number;
  training_time_seconds: number;
  prediction_time_ms: number;
  training_samples: number;
  test_samples: number;
  feature_count: number;
  created_at: string;
}

export interface JobFormData {
  job_title: string;
  company_name: string;
  company_profile: string;
  job_description: string;
  requirements: string;
  benefits: string;
  employment_type: string;
  industry: string;
  function: string;
  salary_range: string;
  location: string;
  company_website: string;
  company_email: string;
  telecommuting: boolean;
}

export interface ApiResponse<T> {
  success: boolean;
  message: string;
  data: T;
}

export interface PaginatedResponse<T> {
  success: boolean;
  message: string;
  data: T[];
  pagination: {
    total: number;
    page: number;
    per_page: number;
    pages: number;
  };
}

export interface Tokens {
  access_token: string;
  refresh_token: string;
  token_type: string;
}

export interface AuthResponse {
  user: User;
  tokens: Tokens;
}
