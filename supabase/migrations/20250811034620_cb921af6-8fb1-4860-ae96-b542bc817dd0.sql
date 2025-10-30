-- Make question_text optional since we only want file uploads
ALTER TABLE company_questions 
ALTER COLUMN question_text DROP NOT NULL;