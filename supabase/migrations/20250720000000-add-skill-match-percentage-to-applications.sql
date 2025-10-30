a-- Migration: Add skill_match_percentage column to applications table
ALTER TABLE public.applications ADD COLUMN IF NOT EXISTS skill_match_percentage INTEGER; 