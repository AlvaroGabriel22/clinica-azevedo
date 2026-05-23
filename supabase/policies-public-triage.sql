-- ============================================================
-- POLÍTICAS RLS PARA O FLUXO PÚBLICO DE TRIAGEM
-- ============================================================
-- A página /triagem é pública (sem login). Para que o formulário
-- consiga criar registros, o role `anon` precisa de permissão
-- de INSERT em três tabelas: patients, screening_forms e appointments.
--
-- Além disso, o componente ScreeningSlotPicker faz SELECT público em:
--   - psychologist_availability (para listar horários do profissional)
--   - appointments              (para saber quais slots já estão ocupados)
--
-- Aplique este script no SQL Editor do Supabase ou via CLI.
-- Os blocos `DROP POLICY IF EXISTS` permitem rodar o script de novo
-- sem quebrar caso as políticas já existam.
-- ============================================================

-- 1. Garante que RLS está ativo (já deve estar, mas reforça)
ALTER TABLE public.patients ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.screening_forms ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.appointments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.psychologist_availability ENABLE ROW LEVEL SECURITY;

-- 2. Patients: permitir INSERT anônimo (criação via triagem)
DROP POLICY IF EXISTS "anon_insert_patients_via_triagem" ON public.patients;
CREATE POLICY "anon_insert_patients_via_triagem"
  ON public.patients
  FOR INSERT
  TO anon
  WITH CHECK (true);

-- 3. Screening forms: permitir INSERT anônimo
DROP POLICY IF EXISTS "anon_insert_screening_forms" ON public.screening_forms;
CREATE POLICY "anon_insert_screening_forms"
  ON public.screening_forms
  FOR INSERT
  TO anon
  WITH CHECK (true);

-- 4. Appointments: permitir INSERT anônimo apenas com status 'agendado'
DROP POLICY IF EXISTS "anon_insert_appointments_via_triagem" ON public.appointments;
CREATE POLICY "anon_insert_appointments_via_triagem"
  ON public.appointments
  FOR INSERT
  TO anon
  WITH CHECK (status = 'agendado');

-- 5. Appointments: permitir SELECT anônimo apenas das colunas mínimas
--    necessárias para descobrir slots ocupados (psicólogo, data, hora).
--    Como Postgres RLS não filtra por colunas, expomos a linha inteira;
--    se quiser restringir colunas, use uma VIEW pública específica.
DROP POLICY IF EXISTS "anon_select_appointments_for_availability" ON public.appointments;
CREATE POLICY "anon_select_appointments_for_availability"
  ON public.appointments
  FOR SELECT
  TO anon
  USING (status IN ('agendado', 'confirmado'));

-- 6. Psychologist availability: permitir SELECT anônimo
DROP POLICY IF EXISTS "anon_select_psychologist_availability" ON public.psychologist_availability;
CREATE POLICY "anon_select_psychologist_availability"
  ON public.psychologist_availability
  FOR SELECT
  TO anon
  USING (is_active = true);

-- ============================================================
-- ALTERNATIVA MAIS SEGURA (recomendada em produção):
-- Em vez de expor a tabela appointments para anon, crie uma VIEW
-- contendo apenas as colunas mínimas e dê SELECT nela:
--
--   CREATE OR REPLACE VIEW public.appointment_slots AS
--   SELECT psychologist_id, appointment_date, start_time, status
--     FROM public.appointments
--    WHERE status IN ('agendado', 'confirmado');
--
--   GRANT SELECT ON public.appointment_slots TO anon;
--
-- E ajuste o ScreeningSlotPicker para ler de `appointment_slots`.
-- ============================================================
