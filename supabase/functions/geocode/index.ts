import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "npm:@supabase/supabase-js@2";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

serve(async (req) => {
  // Handle CORS preflight
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    // Validate authentication
    const authHeader = req.headers.get('Authorization');
    if (!authHeader?.startsWith('Bearer ')) {
      return new Response(
        JSON.stringify({ error: 'Não autorizado' }),
        { status: 401, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
    const supabaseAnonKey = Deno.env.get('SUPABASE_ANON_KEY')!;
    const supabase = createClient(supabaseUrl, supabaseAnonKey, {
      global: { headers: { Authorization: authHeader } },
    });

    const token = authHeader.replace('Bearer ', '');
    const { data: { user }, error: authError } = await supabase.auth.getUser(token);

    if (authError || !user) {
      return new Response(
        JSON.stringify({ error: 'Não autorizado' }),
        { status: 401, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    const mapboxToken = Deno.env.get('MAPBOX_ACCESS_TOKEN');
    if (!mapboxToken) {
      return new Response(
        JSON.stringify({ error: 'Mapbox token não configurado' }),
        { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    const body = await req.json();
    const { query, proximity, retrieve } = body;

    // Generate a session token for Search Box API
    const sessionToken = crypto.randomUUID();

    // Handle retrieve request (get coordinates from mapbox_id)
    if (retrieve) {
      console.log('Retrieving coordinates for mapbox_id:', retrieve, 'user:', user.id);

      const retrieveUrl = `https://api.mapbox.com/search/searchbox/v1/retrieve/${encodeURIComponent(retrieve)}?access_token=${mapboxToken}&session_token=${sessionToken}`;

      const response = await fetch(retrieveUrl);

      if (!response.ok) {
        console.error('Mapbox retrieve error:', response.status, await response.text());
        return new Response(
          JSON.stringify({ error: 'Erro ao buscar coordenadas' }),
          { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
      }

      const data = await response.json();

      if (data.features && data.features.length > 0) {
        const feature = data.features[0];
        const coordinates = {
          lng: feature.geometry?.coordinates?.[0] || feature.properties?.coordinates?.longitude,
          lat: feature.geometry?.coordinates?.[1] || feature.properties?.coordinates?.latitude,
        };

        console.log('Retrieved coordinates:', coordinates);

        return new Response(
          JSON.stringify({ coordinates }),
          { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
      }

      return new Response(
        JSON.stringify({ error: 'Coordenadas não encontradas' }),
        { status: 404, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // Handle search/suggest request
    if (!query || typeof query !== 'string' || query.trim().length < 2) {
      return new Response(
        JSON.stringify({ suggestions: [] }),
        { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    console.log('Searching query:', query, 'proximity:', proximity, 'user:', user.id);

    // Build Mapbox Search Box API URL
    const params = new URLSearchParams({
      access_token: mapboxToken,
      q: query.trim(),
      language: 'pt',
      country: 'BR',
      limit: '8',
      session_token: sessionToken,
      // POI categories that are relevant for navigation
      types: 'poi,address,place,locality,neighborhood,street',
    });

    // Add proximity if user location is available
    if (proximity?.lng && proximity?.lat) {
      params.append('proximity', `${proximity.lng},${proximity.lat}`);
    }

    const url = `https://api.mapbox.com/search/searchbox/v1/suggest?${params.toString()}`;

    const response = await fetch(url);

    if (!response.ok) {
      console.error('Mapbox search error:', response.status, await response.text());
      return new Response(
        JSON.stringify({ error: 'Erro ao buscar endereços' }),
        { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    const data = await response.json();

    // Transform Search Box API response to our format
    const suggestions = data.suggestions?.map((item: any) => ({
      id: item.mapbox_id,
      mapboxId: item.mapbox_id,
      name: item.name || item.place_formatted?.split(',')[0] || '',
      fullAddress: item.full_address || item.place_formatted || '',
      // Search Box suggest endpoint doesn't return coordinates directly
      // They need to be retrieved separately using the retrieve endpoint
      coordinates: null,
      type: item.feature_type || 'place',
    })) || [];

    console.log(`Found ${suggestions.length} suggestions`);

    return new Response(
      JSON.stringify({ suggestions }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );

  } catch (error) {
    console.error('Geocode function error:', error);
    return new Response(
      JSON.stringify({ error: 'Erro interno' }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }
});
