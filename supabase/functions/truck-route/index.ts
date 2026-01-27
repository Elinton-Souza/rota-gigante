import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "npm:@supabase/supabase-js@2";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

interface RouteRequest {
  origin: { lat: number; lng: number };
  destination: { lat: number; lng: number };
}

// Input validation function
function validateCoordinates(coords: unknown): coords is { lat: number; lng: number } {
  if (!coords || typeof coords !== 'object') return false;
  const c = coords as Record<string, unknown>;
  if (typeof c.lat !== 'number' || typeof c.lng !== 'number') return false;
  if (c.lat < -90 || c.lat > 90) return false;
  if (c.lng < -180 || c.lng > 180) return false;
  if (isNaN(c.lat) || isNaN(c.lng)) return false;
  if (!isFinite(c.lat) || !isFinite(c.lng)) return false;
  return true;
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
        JSON.stringify({ error: 'Erro de configuração do servidor' }),
        { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // 1. Validar JWT do usuário
    const authHeader = req.headers.get('Authorization');
    if (!authHeader) {
      console.error('Authorization header missing');
      return new Response(
        JSON.stringify({ error: 'Autenticação necessária' }),
        { status: 401, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
    const supabaseAnonKey = Deno.env.get('SUPABASE_ANON_KEY')!;
    
    const supabase = createClient(supabaseUrl, supabaseAnonKey, {
      global: { headers: { Authorization: authHeader } },
    });

    // Validar token e obter usuário
    const token = authHeader.replace('Bearer ', '');
    const { data: { user }, error: authError } = await supabase.auth.getUser(token);

    if (authError || !user) {
      console.error('JWT validation failed:', authError?.message);
      return new Response(
        JSON.stringify({ error: 'Token inválido ou expirado' }),
        { status: 401, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    console.log('Usuário autenticado:', user.id);

    // 2. Parse and validate request body
    let body: unknown;
    try {
      body = await req.json();
    } catch {
      console.error('Invalid JSON payload');
      return new Response(
        JSON.stringify({ error: 'Dados inválidos' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    const requestBody = body as Record<string, unknown>;
    
    // Validate coordinates
    if (!validateCoordinates(requestBody.origin) || !validateCoordinates(requestBody.destination)) {
      console.error('Invalid coordinates provided:', requestBody);
      return new Response(
        JSON.stringify({ error: 'Coordenadas inválidas' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    const origin = requestBody.origin as { lat: number; lng: number };
    const destination = requestBody.destination as { lat: number; lng: number };

    // 3. Buscar veículo ATIVO do usuário (obrigatório)
    const { data: perfil, error: perfilError } = await supabase
      .from('perfil_veiculo')
      .select('altura, largura, peso, comprimento')
      .eq('user_id', user.id)
      .eq('ativo', true)
      .maybeSingle();

    if (perfilError) {
      console.error('Erro ao buscar perfil do veículo:', perfilError.message);
      return new Response(
        JSON.stringify({ error: 'Erro ao buscar perfil do veículo.' }),
        { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    if (!perfil) {
      console.log('Nenhum veículo ativo encontrado para o usuário:', user.id);
      return new Response(
        JSON.stringify({ error: 'Nenhum veículo ativo. Configure e selecione um veículo em Configurações.' }),
        { status: 404, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    console.log('Perfil do veículo:', perfil);
    console.log('Route request:', { 
      origin, 
      destination, 
      altura: perfil.altura,
      largura: perfil.largura,
      peso: perfil.peso,
      comprimento: perfil.comprimento
    });

    // 3. Chamar Mapbox - usando driving-traffic (truck requer assinatura enterprise)
    // O perfil do veículo será usado para alertas no frontend
    const coordinates = `${origin.lng},${origin.lat};${destination.lng},${destination.lat}`;
    const url = `https://api.mapbox.com/directions/v5/mapbox/driving-traffic/${coordinates}?` + new URLSearchParams({
      access_token: mapboxToken,
      geometries: 'geojson',
      overview: 'full',
      steps: 'true',
      annotations: 'maxspeed,congestion',
    }).toString();

    console.log('Calling Mapbox API...');
    
    const response = await fetch(url);
    const data = await response.json();

    if (!response.ok) {
      console.error('Mapbox API error:', data);
      // Generic error - don't expose Mapbox API details to client
      return new Response(
        JSON.stringify({ error: 'Erro ao calcular rota. Por favor, tente novamente.' }),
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
    
    // Extract maxspeed annotations from route legs
    const maxspeedAnnotations = route.legs[0]?.annotation?.maxspeed || [];
    
    // Extract relevant info with full step details for navigation
    const result = {
      distance: route.distance, // meters
      duration: route.duration, // seconds
      geometry: route.geometry, // GeoJSON LineString
      maxspeedAnnotations, // Array of speed limits per route segment
      steps: route.legs[0]?.steps?.map((step: any) => ({
        instruction: step.maneuver.instruction,
        distance: step.distance,
        duration: step.duration,
        name: step.name || '',
        maneuver: {
          type: step.maneuver.type,
          modifier: step.maneuver.modifier,
          bearing_after: step.maneuver.bearing_after,
          bearing_before: step.maneuver.bearing_before,
          location: step.maneuver.location,
        },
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
    // Don't expose internal error details to client
    return new Response(
      JSON.stringify({ error: 'Erro ao calcular rota. Por favor, tente novamente.' }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }
});
