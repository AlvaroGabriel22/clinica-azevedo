// ============================================================
// TIPOS DO SISTEMA – CLÍNICA DE PSICOTERAPIA AZEVEDO
// ============================================================

export type UserRole = 'patient' | 'psychologist' | 'admin'

export interface Profile {
  id: string
  full_name: string | null
  phone: string | null
  avatar_url: string | null
  role: UserRole
  created_at: string
  updated_at: string
}

export interface Psychologist {
  id: string
  profile_id: string | null
  name: string
  crp: string
  specialties: string[] | null
  bio: string | null
  photo_url: string | null
  color: string
  is_active: boolean
  created_at: string
  updated_at: string
}

export interface Plan {
  id: string
  name: string
  description: string | null
  price_cents: number
  sessions_per_month: number | null
  session_duration_minutes: number
  features: string[] | null
  is_active: boolean
  created_at: string
}

export interface Patient {
  id: string
  profile_id: string | null
  full_name: string
  email: string
  phone: string | null
  birth_date: string | null
  gender: string | null
  occupation: string | null
  emergency_contact_name: string | null
  emergency_contact_phone: string | null
  how_found_us: string | null
  notes: string | null
  is_active: boolean
  created_at: string
  updated_at: string
}

export interface ScreeningForm {
  id: string
  patient_id: string | null
  full_name: string
  email: string
  phone: string
  birth_date: string | null
  gender: string | null
  occupation: string | null
  main_complaint: string
  symptoms: string[] | null
  symptom_duration: string | null
  previous_therapy: boolean
  previous_therapy_details: string | null
  current_medications: boolean
  current_medications_details: string | null
  plan_id: string | null
  preferred_psychologist_id: string | null
  preferred_days: string[] | null
  preferred_time: string | null
  how_found_us: string | null
  urgency_level: 'baixa' | 'normal' | 'alta' | 'urgente'
  status: 'pendente' | 'em_analise' | 'aprovado' | 'agendado' | 'rejeitado'
  notes: string | null
  created_at: string
  updated_at: string
}

export interface PsychologistAvailability {
  id: string
  psychologist_id: string
  day_of_week: number
  start_time: string
  end_time: string
  session_duration_minutes: number
  break_between_sessions_minutes: number
  is_active: boolean
  created_at: string
}

export type AppointmentStatus =
  | 'agendado'
  | 'confirmado'
  | 'concluido'
  | 'cancelado'
  | 'faltou'
  | 'reagendado'

export interface Appointment {
  id: string
  patient_id: string
  psychologist_id: string
  plan_id: string | null
  appointment_date: string
  start_time: string
  end_time: string
  status: AppointmentStatus
  modality: 'presencial' | 'online'
  session_type: 'individual' | 'casal' | 'familia' | 'grupo'
  notes: string | null
  patient_notes: string | null
  cancellation_reason: string | null
  rescheduled_from: string | null
  created_at: string
  updated_at: string
  // Joins
  patient?: Patient
  psychologist?: Psychologist
  plan?: Plan
}

export interface AppointmentReminder {
  id: string
  appointment_id: string
  reminder_type: 'email' | 'sms' | 'whatsapp'
  scheduled_for: string
  sent_at: string | null
  status: 'pendente' | 'enviado' | 'falhou'
  message: string | null
  created_at: string
}
