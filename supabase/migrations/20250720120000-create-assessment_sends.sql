-- Create table for tracking assessment sends
CREATE TABLE IF NOT EXISTS assessment_sends (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  test_id uuid NOT NULL,
  user_id uuid NOT NULL,
  send_status text NOT NULL DEFAULT 'pending',
  sent_at timestamptz DEFAULT now(),
  UNIQUE (test_id, user_id)
); 