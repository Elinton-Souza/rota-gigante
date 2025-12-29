import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.49.1";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

interface RouteRequest {
  origin: { lat: number; lng: number };
  destination: { lat: number; lng: number };
}

serve(async (req) => {
  // Handle CORS preflight requests
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const mapboxToken = Deno.env.get('MAPBOX_ACCESS_TOKEN');
    
    if (!mapboxToken) {
      console.error('MAPBOX_ACCESS_TOKEN not configured');
      return new Response(
        JSON.stringify({ error: 'Mapbox token not configured' }),
        { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // Criar cliente Supabase autenticado com o token do usuário
    const authHeader = req.headers.get('Authorization');
    const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
    const supabaseAnonKey = Deno.env.get('SUPABASE_ANON_KEY')!;
    
    const supabase = createClient(supabaseUrl, supabaseAnonKey, {
      global: { headers: { Authorization: authHeader! } },
    });

    // Buscar perfil do veículo do banco (RLS filtra pelo usuário)
    const { data: perfil, error: perfilError } = await supabase
      .from('perfil_veiculo')
      .select('altura, largura, peso, comprimento')
      .maybeSingle();

    if (perfilError) {
      console.error('Erro ao buscar perfil do veículo:', perfilError);
    }

    console.log('Perfil do veículo:', perfil);

    const body: RouteRequest = await req.json();
    const { origin, destination } = body;

    // Usar dimensões do banco
    const vehicleHeight = perfil?.altura;
    const vehicleWidth = perfil?.largura;
    const vehicleWeight = perfil?.peso;
    const vehicleLength = perfil?.comprimento;

    console.log('Route request:', { origin, destination, vehicleHeight, vehicleWidth, vehicleWeight, vehicleLength });

    // Build URL with truck profile
    const coordinates = `${origin.lng},${origin.lat};${destination.lng},${destination.lat}`;
    let url = `https://api.mapbox.com/directions/v5/mapbox/driving-traffic/${coordinates}`;
    
    // Add parameters
    const params = new URLSearchParams({
      access_token: mapboxToken,
      geometries: 'geojson',
      overview: 'full',
      steps: 'true',
      annotations: 'maxspeed,congestion',
    });

    // Add vehicle restrictions if available in database
    if (vehicleHeight) {
      params.append('max_height', vehicleHeight.toString());
    }
    if (vehicleWidth) {
      params.append('max_width', vehicleWidth.toString());
    }
    if (vehicleWeight) {
      // Mapbox expects weight in metric tons
      params.append('max_weight', (vehicleWeight / 1000).toString());
    }

    url += `?${params.toString()}`;

    console.log('Calling Mapbox API...');
    
    const response = await fetch(url);
    const data = await response.json();

    if (!response.ok) {
      console.error('Mapbox API error:', data);
      return new Response(
        JSON.stringify({ error: data.message || 'Error fetching route' }),
        { status: response.status, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    if (!data.routes || data.routes.length === 0) {
      console.log('No route found');
      return new Response(
        JSON.stringify({ error: 'No route found' }),
        { status: 404, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    const route = data.routes[0];
    
    // Extract relevant info
    const result = {
      distance: route.distance, // meters
      duration: route.duration, // seconds
      geometry: route.geometry, // GeoJSON LineString
      steps: route.legs[0]?.steps?.map((step: any) => ({
        instruction: step.maneuver.instruction,
        distance: step.distance,
        duration: step.duration,
        name: step.name,
      })),
      waypoints: data.waypoints,
    };

    console.log('Route calculated successfully:', {
      distance: `${(result.distance / 1000).toFixed(1)}km`,
      duration: `${Math.round(result.duration / 60)}min`
    });

    return new Response(
      JSON.stringify(result),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  } catch (error) {
    console.error('Error in truck-route:', error);
    const errorMessage = error instanceof Error ? error.message : 'Unknown error';
    return new Response(
      JSON.stringify({ error: errorMessage }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }
});
