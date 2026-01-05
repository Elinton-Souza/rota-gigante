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

    // 1. Validar JWT do usuário
    const authHeader = req.headers.get('Authorization');
    if (!authHeader) {
      console.error('Authorization header missing');
      return new Response(
        JSON.stringify({ error: 'Authorization header required' }),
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

    // 2. Buscar veículo ATIVO do usuário (obrigatório)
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

    const body: RouteRequest = await req.json();
    const { origin, destination } = body;

    console.log('Route request:', { 
      origin, 
      destination, 
      altura: perfil.altura,
      largura: perfil.largura,
      peso: perfil.peso,
      comprimento: perfil.comprimento
    });

    // 3. Chamar Mapbox com perfil TRUCK (não driving-traffic)
    const coordinates = `${origin.lng},${origin.lat};${destination.lng},${destination.lat}`;
    let url = `https://api.mapbox.com/directions/v5/mapbox/truck/${coordinates}`;
    
    // Parâmetros base
    const params = new URLSearchParams({
      access_token: mapboxToken,
      geometries: 'geojson',
      overview: 'full',
      steps: 'true',
      annotations: 'maxspeed,congestion',
    });

    // Adicionar restrições do veículo (parâmetros do Mapbox Truck API)
    if (perfil.altura) {
      params.append('height', perfil.altura.toString());
    }
    if (perfil.largura) {
      params.append('width', perfil.largura.toString());
    }
    if (perfil.peso) {
      // Mapbox espera peso em toneladas métricas
      params.append('weight', (perfil.peso / 1000).toString());
    }
    if (perfil.comprimento) {
      params.append('length', perfil.comprimento.toString());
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
