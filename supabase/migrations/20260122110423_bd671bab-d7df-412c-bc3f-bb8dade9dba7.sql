-- Add new alert types to the enum
ALTER TYPE alert_type ADD VALUE IF NOT EXISTS 'buraco';
ALTER TYPE alert_type ADD VALUE IF NOT EXISTS 'objeto_via';
ALTER TYPE alert_type ADD VALUE IF NOT EXISTS 'radar_fixo';
ALTER TYPE alert_type ADD VALUE IF NOT EXISTS 'transito_lento';
ALTER TYPE alert_type ADD VALUE IF NOT EXISTS 'perigo';

-- Create alert_votes table for user voting on alerts
CREATE TABLE public.alert_votes (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  alert_id UUID NOT NULL REFERENCES public.alerts(id) ON DELETE CASCADE,
  user_id UUID NOT NULL,
  vote_type TEXT NOT NULL CHECK (vote_type IN ('confirm', 'deny')),
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  UNIQUE(alert_id, user_id)
);

-- Enable RLS on alert_votes
ALTER TABLE public.alert_votes ENABLE ROW LEVEL SECURITY;

-- Users can view votes on active alerts
CREATE POLICY "Users can view votes on alerts"
ON public.alert_votes
FOR SELECT
USING (auth.uid() IS NOT NULL);

-- Users can create their own votes
CREATE POLICY "Users can create votes"
ON public.alert_votes
FOR INSERT
WITH CHECK (auth.uid() = user_id);

-- Users can update their own votes
CREATE POLICY "Users can update own votes"
ON public.alert_votes
FOR UPDATE
USING (auth.uid() = user_id);

-- Users can delete their own votes
CREATE POLICY "Users can delete own votes"
ON public.alert_votes
FOR DELETE
USING (auth.uid() = user_id);

-- Create function to process votes and update alert confirmations
CREATE OR REPLACE FUNCTION public.process_alert_vote()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_alert_user_id UUID;
  v_vote_delta INTEGER;
BEGIN
  -- Get the alert owner to prevent self-voting
  SELECT user_id INTO v_alert_user_id FROM alerts WHERE id = COALESCE(NEW.alert_id, OLD.alert_id);
  
  -- Prevent users from voting on their own alerts
  IF TG_OP = 'INSERT' AND NEW.user_id = v_alert_user_id THEN
    RAISE EXCEPTION 'Cannot vote on your own alert';
  END IF;

  IF TG_OP = 'INSERT' THEN
    -- New vote
    v_vote_delta := CASE WHEN NEW.vote_type = 'confirm' THEN 1 ELSE -1 END;
    
    UPDATE alerts 
    SET confirmations = GREATEST(0, confirmations + v_vote_delta),
        -- Extend expiration for highly confirmed alerts
        expires_at = CASE 
          WHEN NEW.vote_type = 'confirm' AND confirmations >= 3 
          THEN GREATEST(expires_at, now() + interval '1 hour')
          ELSE expires_at
        END,
        -- Deactivate if confirmations drop to 0
        is_active = CASE 
          WHEN confirmations + v_vote_delta <= 0 THEN false 
          ELSE is_active 
        END
    WHERE id = NEW.alert_id;
    
    RETURN NEW;
    
  ELSIF TG_OP = 'UPDATE' THEN
    -- Changed vote (e.g., from confirm to deny)
    IF OLD.vote_type != NEW.vote_type THEN
      v_vote_delta := CASE WHEN NEW.vote_type = 'confirm' THEN 2 ELSE -2 END;
      
      UPDATE alerts 
      SET confirmations = GREATEST(0, confirmations + v_vote_delta),
          is_active = CASE 
            WHEN confirmations + v_vote_delta <= 0 THEN false 
            ELSE is_active 
          END
      WHERE id = NEW.alert_id;
    END IF;
    
    RETURN NEW;
    
  ELSIF TG_OP = 'DELETE' THEN
    -- Removed vote - reverse the effect
    v_vote_delta := CASE WHEN OLD.vote_type = 'confirm' THEN -1 ELSE 1 END;
    
    UPDATE alerts 
    SET confirmations = GREATEST(0, confirmations + v_vote_delta)
    WHERE id = OLD.alert_id;
    
    RETURN OLD;
  END IF;
  
  RETURN NULL;
END;
$$;

-- Create trigger to process votes
CREATE TRIGGER on_alert_vote_change
AFTER INSERT OR UPDATE OR DELETE ON public.alert_votes
FOR EACH ROW
EXECUTE FUNCTION public.process_alert_vote();

-- Update public_alerts view to include user's vote status (will need to be queried separately)
-- The view itself remains unchanged, but we can now join with alert_votes