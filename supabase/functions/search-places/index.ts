import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

interface PhotonFeature {
  geometry: {
    coordinates: [number, number]; // [lng, lat]
  };
  properties: {
    name?: string;
    street?: string;
    housenumber?: string;
    city?: string;
    state?: string;
    country?: string;
    postcode?: string;
    osm_id?: number;
    osm_type?: string;
    type?: string;
  };
}

interface TransformedSuggestion {
  id: string;
  name: string;
  fullAddress: string;
  coordinates: { lat: number; lng: number };
  type: string;
}

serve(async (req) => {
  // Handle CORS preflight
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    // Validate JWT
    const authHeader = req.headers.get('Authorization');
    if (!authHeader?.startsWith('Bearer ')) {
      return new Response(
        JSON.stringify({ error: 'Unauthorized' }),
        { status: 401, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    const { createClient } = await import("https://esm.sh/@supabase/supabase-js@2");
    const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
    const supabaseAnonKey = Deno.env.get('SUPABASE_ANON_KEY')!;
    
    const supabase = createClient(supabaseUrl, supabaseAnonKey, {
      global: { headers: { Authorization: authHeader } }
    });

    const token = authHeader.replace('Bearer ', '');
    const { data: claimsData, error: claimsError } = await supabase.auth.getClaims(token);
    
    if (claimsError || !claimsData?.claims) {
      return new Response(
        JSON.stringify({ error: 'Invalid token' }),
        { status: 401, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    const body = await req.json();
    const { query, proximity } = body;

    if (!query || typeof query !== 'string' || query.trim().length < 2) {
      return new Response(
        JSON.stringify({ suggestions: [] }),
        { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // Build Photon API URL
    const params = new URLSearchParams({
      q: query.trim(),
      lang: 'pt',
      limit: '15', // Request more to filter Brazil
    });

    // Add proximity bias if available
    if (proximity?.lat && proximity?.lng) {
      params.append('lat', proximity.lat.toString());
      params.append('lon', proximity.lng.toString());
    }

    const photonUrl = `https://photon.komoot.io/api/?${params.toString()}`;
    
    console.log('Fetching from Photon:', photonUrl);

    const response = await fetch(photonUrl, {
      headers: {
        'Accept': 'application/json',
        'User-Agent': 'RotaGigante/1.0',
      },
    });

    if (!response.ok) {
      console.error('Photon API error:', response.status, await response.text());
      return new Response(
        JSON.stringify({ error: 'Erro ao buscar endereços' }),
        { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    const data = await response.json();
    const features: PhotonFeature[] = data.features || [];

    // Filter for Brazil and transform
    const suggestions: TransformedSuggestion[] = features
      .filter((feature) => {
        const country = feature.properties?.country?.toLowerCase();
        return country === 'brazil' || country === 'brasil';
      })
      .slice(0, 8) // Limit to 8 results
      .map((feature) => {
        const props = feature.properties;
        const [lng, lat] = feature.geometry.coordinates;

        // Build the display name
        let name = props.name || '';
        if (!name && props.street) {
          name = props.housenumber 
            ? `${props.street}, ${props.housenumber}`
            : props.street;
        }
        if (!name && props.city) {
          name = props.city;
        }

        // Build full address
        const addressParts: string[] = [];
        if (props.name) addressParts.push(props.name);
        if (props.street) {
          const streetPart = props.housenumber 
            ? `${props.street}, ${props.housenumber}`
            : props.street;
          if (streetPart !== props.name) addressParts.push(streetPart);
        }
        if (props.city) addressParts.push(props.city);
        if (props.state) addressParts.push(props.state);
        if (props.postcode) addressParts.push(props.postcode);
        if (props.country) addressParts.push(props.country);

        const fullAddress = addressParts.join(', ') || name;

        // Create unique ID
        const id = `${props.osm_type || 'node'}-${props.osm_id || Math.random().toString(36).substr(2, 9)}`;

        return {
          id,
          name: name || fullAddress.split(',')[0],
          fullAddress,
          coordinates: { lat, lng },
          type: props.type || 'place',
        };
      });

    console.log(`Photon returned ${features.length} features, ${suggestions.length} in Brazil`);

    return new Response(
      JSON.stringify({ suggestions }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );

  } catch (error) {
    console.error('Search places error:', error);
    return new Response(
      JSON.stringify({ error: 'Erro interno do servidor' }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }
});
