
# Full Security Audit - Addressing Warn-Level Issues

## Current Security Posture Summary

| Level | Count | Status |
|-------|-------|--------|
| Error | 1 | Ignored (intentional design) |
| Warn | 3 | **To be addressed** |
| Info | 2 | 1 positive, 1 minor improvement |

## Warn-Level Findings to Address

### 1. `security_definer_vote` - SECURITY DEFINER Function
**Risk**: The `process_alert_vote()` function uses SECURITY DEFINER which bypasses RLS.

**Analysis**: After reviewing the function, this is actually a well-implemented use of SECURITY DEFINER:
- `search_path` is fixed to `public` (prevents path hijacking)
- Input comes from trigger context (already passed RLS checks)
- Validates users cannot vote on their own alerts
- No SQL injection risk

**Action**: Mark as **intentionally ignored** with documented justification.

---

### 2. `mapbox_token_exposed` - Third-party Token Exposure
**Risk**: Mapbox token is exposed to authenticated users who could extract and abuse it.

**Current Protection**:
- Requires authentication
- Token stored as server-side secret

**Action**: Implement defense-in-depth by sanitizing error messages to prevent information leakage. Additionally, document that URL restrictions should be configured in the Mapbox dashboard (external action required by user).

**Code Changes**:
Update `get-mapbox-token/index.ts` to return generic error messages:

```typescript
} catch (error) {
  console.error('Error in get-mapbox-token:', error);
  // Generic error - don't expose internal details
  return new Response(
    JSON.stringify({ error: 'Erro ao obter token do mapa' }),
    { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
  );
}
```

---

### 3. `no_rate_limiting` - Missing Rate Limiting
**Risk**: Authenticated users can make unlimited requests, potentially exhausting paid API quotas (especially ElevenLabs TTS at ~$0.30 per 1K chars).

**Current Protection**:
- Authentication required
- Input validation (text length limits)
- Coordinate validation

**Action**: Implement simple in-memory rate limiting per user for the most critical endpoint (elevenlabs-tts). Use a basic approach that works without external dependencies.

**Implementation Strategy**:
Since we cannot use external services like Upstash Redis in this context, implement a simple **per-request tracking** approach with user ID-based limiting using Deno KV or in-memory state. 

For a simpler and immediate improvement:
1. Add a daily usage counter check against the database
2. Create a `user_api_usage` table to track requests
3. Edge functions check usage before processing

**Files to Create/Modify**:
- Create database migration for `user_api_usage` table
- Update `elevenlabs-tts/index.ts` with usage checking

---

### 4. `edge_func_error_details` - Minor Information Disclosure (Info Level)
**Risk**: Some edge functions return third-party API error details that could reveal system information.

**Current State**:
- `truck-route`: Returns Mapbox `data.message` on errors
- `elevenlabs-tts`: Returns `error.message` to client
- `get-mapbox-token`: Returns error message to client

**Action**: Update all edge functions to return only generic error messages while logging details server-side.

---

## Implementation Plan

### Step 1: Update `get-mapbox-token` Edge Function
- Sanitize error messages
- Return generic "Erro ao obter token do mapa" instead of exposing error details

### Step 2: Update `elevenlabs-tts` Edge Function
- Sanitize error messages
- Return generic "Erro ao gerar audio" for all errors
- Keep detailed logging server-side

### Step 3: Update `truck-route` Edge Function
- Already mostly sanitized
- Ensure Mapbox API errors don't leak through `data.message`

### Step 4: Create Rate Limiting Infrastructure
Create a simple usage tracking table:
```sql
CREATE TABLE public.user_api_usage (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL,
  endpoint TEXT NOT NULL,
  request_count INTEGER DEFAULT 1,
  reset_at TIMESTAMP WITH TIME ZONE NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
  UNIQUE(user_id, endpoint, reset_at)
);

-- RLS: Users can only see their own usage
ALTER TABLE public.user_api_usage ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own usage"
  ON public.user_api_usage FOR SELECT
  USING (auth.uid() = user_id);

-- Function to check and increment usage
CREATE OR REPLACE FUNCTION public.check_rate_limit(
  p_user_id UUID,
  p_endpoint TEXT,
  p_max_requests INTEGER,
  p_window_hours INTEGER
)
RETURNS BOOLEAN
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_current_window TIMESTAMP WITH TIME ZONE;
  v_current_count INTEGER;
BEGIN
  -- Calculate current window start
  v_current_window := date_trunc('hour', now());
  
  -- Get or create usage record
  INSERT INTO user_api_usage (user_id, endpoint, request_count, reset_at)
  VALUES (p_user_id, p_endpoint, 1, v_current_window + (p_window_hours || ' hours')::interval)
  ON CONFLICT (user_id, endpoint, reset_at)
  DO UPDATE SET request_count = user_api_usage.request_count + 1
  RETURNING request_count INTO v_current_count;
  
  -- Check if under limit
  RETURN v_current_count <= p_max_requests;
END;
$$;
```

### Step 5: Integrate Rate Limiting in `elevenlabs-tts`
Add rate limit check before processing:
```typescript
// Check rate limit (50 requests per hour)
const { data: allowed, error: rlError } = await supabase.rpc('check_rate_limit', {
  p_user_id: claimsData.claims.sub,
  p_endpoint: 'elevenlabs-tts',
  p_max_requests: 50,
  p_window_hours: 1
});

if (rlError || !allowed) {
  return new Response(
    JSON.stringify({ error: 'Limite de requisições excedido. Tente novamente em 1 hora.' }),
    { status: 429, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
  );
}
```

### Step 6: Update Security Findings
- Mark `security_definer_vote` as ignored with justification
- Delete or update other findings after fixes

---

## Summary of Changes

| File | Action |
|------|--------|
| `supabase/functions/get-mapbox-token/index.ts` | Sanitize error messages |
| `supabase/functions/elevenlabs-tts/index.ts` | Sanitize errors + add rate limiting |
| `supabase/functions/truck-route/index.ts` | Sanitize Mapbox API error leakage |
| Database Migration | Create `user_api_usage` table + rate limit function |

---

## External Actions Required (Documentation for User)

1. **Mapbox Dashboard**: Configure URL restrictions on the Mapbox token to limit usage to the app's domain only (https://rota-gigante.lovable.app and preview URLs)

2. **Monitor Usage**: Set up alerts in Mapbox and ElevenLabs dashboards for unusual usage patterns

---

## Technical Details

### Rate Limits to Implement

| Endpoint | Limit | Window | Reason |
|----------|-------|--------|--------|
| `elevenlabs-tts` | 50 requests | 1 hour | Paid API (~$0.30/1K chars) |
| `truck-route` | 200 requests | 1 hour | Quota-limited |
| `search-places` | 300 requests | 1 hour | Free but abuse prevention |
| `get-mapbox-token` | 20 requests | 1 hour | Token retrieval |

### Error Message Sanitization Pattern
```typescript
// BAD - Leaks information
return new Response(
  JSON.stringify({ error: error.message }),
  { status: 500 }
);

// GOOD - Generic message, detailed logging
console.error('Detailed error:', error);
return new Response(
  JSON.stringify({ error: 'Erro ao processar requisição' }),
  { status: 500 }
);
```
