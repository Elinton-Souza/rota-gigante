import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

interface RouteRequest {
  origin: { lat: number; lng: number };
  destination: { lat: number; lng: number };
  vehicleHeight?: number; // meters
  vehicleWidth?: number;  // meters  
  vehicleWeight?: number; // kg
  vehicleLength?: number; // meters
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

    const body: RouteRequest = await req.json();
    const { origin, destination, vehicleHeight, vehicleWidth, vehicleWeight, vehicleLength } = body;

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

    // Add vehicle restrictions if provided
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
