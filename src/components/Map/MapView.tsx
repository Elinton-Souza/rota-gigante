import React, { useEffect, useRef, useState, useImperativeHandle, forwardRef } from 'react';
import mapboxgl from 'mapbox-gl';
import 'mapbox-gl/dist/mapbox-gl.css';
import { useTheme } from '@/contexts/ThemeContext';
import { AlertCircle, Loader2, MapPin } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';

export interface MapViewHandle {
  drawRoute: (geometry: GeoJSON.LineString) => void;
  clearRoute: () => void;
  getMap: () => mapboxgl.Map | null;
}

interface MapViewProps {
  onLocationUpdate?: (coords: { lat: number; lng: number }) => void;
  onMapReady?: () => void;
}

const MapView = forwardRef<MapViewHandle, MapViewProps>(({ onLocationUpdate, onMapReady }, ref) => {
  const mapContainer = useRef<HTMLDivElement>(null);
  const map = useRef<mapboxgl.Map | null>(null);
  const { actualTheme } = useTheme();
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [accessToken, setAccessToken] = useState<string | null>(null);
  const [locationStatus, setLocationStatus] = useState<'pending' | 'granted' | 'denied' | 'unavailable'>('pending');

  // Default to São Paulo, Brazil
  const defaultCenter: [number, number] = [-46.6333, -23.5505];

  // Fetch Mapbox token from edge function
  useEffect(() => {
    const fetchToken = async () => {
      try {
        const { data, error } = await supabase.functions.invoke('get-mapbox-token');
        
        if (error) {
          console.error('Error fetching Mapbox token:', error);
          setError('Erro ao carregar configuração do mapa');
          setLoading(false);
          return;
        }

        if (data?.token) {
          setAccessToken(data.token);
        } else {
          setError('Token do Mapbox não configurado');
        }
      } catch (err) {
        console.error('Failed to fetch Mapbox token:', err);
        setError('Erro ao conectar com o servidor');
      } finally {
        setLoading(false);
      }
    };

    fetchToken();
  }, []);

  // Expose methods to parent
  useImperativeHandle(ref, () => ({
    drawRoute: (geometry: GeoJSON.LineString) => {
      if (!map.current) return;

      // Remove existing route if any
      if (map.current.getSource('route')) {
        map.current.removeLayer('route-line');
        map.current.removeSource('route');
      }

      // Add route source
      map.current.addSource('route', {
        type: 'geojson',
        data: {
          type: 'Feature',
          properties: {},
          geometry,
        },
      });

      // Add route layer
      map.current.addLayer({
        id: 'route-line',
        type: 'line',
        source: 'route',
        layout: {
          'line-join': 'round',
          'line-cap': 'round',
        },
        paint: {
          'line-color': actualTheme === 'dark' ? '#60a5fa' : '#2563eb',
          'line-width': 6,
          'line-opacity': 0.8,
        },
      });

      // Fit map to route bounds
      const coordinates = geometry.coordinates as [number, number][];
      const bounds = coordinates.reduce(
        (bounds, coord) => bounds.extend(coord as [number, number]),
        new mapboxgl.LngLatBounds(coordinates[0], coordinates[0])
      );

      map.current.fitBounds(bounds, { padding: 80 });
    },
    clearRoute: () => {
      if (!map.current) return;
      if (map.current.getSource('route')) {
        map.current.removeLayer('route-line');
        map.current.removeSource('route');
      }
    },
    getMap: () => map.current,
  }));

  // Initialize map when token is available
  useEffect(() => {
    if (!mapContainer.current || !accessToken) return;

    try {
      mapboxgl.accessToken = accessToken;

      const style = actualTheme === 'dark' 
        ? 'mapbox://styles/mapbox/navigation-night-v1'
        : 'mapbox://styles/mapbox/navigation-day-v1';

      map.current = new mapboxgl.Map({
        container: mapContainer.current,
        style,
        center: defaultCenter,
        zoom: 13,
        pitch: 45,
        bearing: 0,
      });

      // Add navigation controls
      map.current.addControl(
        new mapboxgl.NavigationControl({
          visualizePitch: true,
        }),
        'top-right'
      );

      // Add geolocate control
      const geolocateControl = new mapboxgl.GeolocateControl({
        positionOptions: {
          enableHighAccuracy: true,
        },
        trackUserLocation: true,
        showUserHeading: true,
      });

      map.current.addControl(geolocateControl, 'top-right');

      // Auto-trigger geolocation
      map.current.on('load', () => {
        geolocateControl.trigger();
        onMapReady?.();
      });

      // Handle location updates
      geolocateControl.on('geolocate', (e: any) => {
        const { longitude, latitude } = e.coords;
        setLocationStatus('granted');
        onLocationUpdate?.({ lat: latitude, lng: longitude });
      });

      // Handle geolocation errors
      geolocateControl.on('error', (e: GeolocationPositionError) => {
        console.warn('Geolocation error:', e.message);
        if (e.code === 1) { // PERMISSION_DENIED
          setLocationStatus('denied');
        } else {
          setLocationStatus('unavailable');
        }
      });

      setError(null);
    } catch (err) {
      setError('Erro ao carregar o mapa. Verifique a configuração.');
    }

    return () => {
      map.current?.remove();
    };
  }, [accessToken]);

  // Update map style when theme changes
  useEffect(() => {
    if (!map.current) return;

    const style = actualTheme === 'dark'
      ? 'mapbox://styles/mapbox/navigation-night-v1'
      : 'mapbox://styles/mapbox/navigation-day-v1';

    map.current.setStyle(style);
  }, [actualTheme]);

  if (loading) {
    return (
      <div className="absolute inset-0 flex items-center justify-center bg-background">
        <div className="text-center">
          <Loader2 className="h-8 w-8 animate-spin text-primary mx-auto mb-2" />
          <p className="text-sm text-muted-foreground">Carregando mapa...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="absolute inset-0 flex items-center justify-center bg-muted">
        <div className="text-center p-6">
          <AlertCircle className="h-12 w-12 text-warning mx-auto mb-4" />
          <p className="text-foreground font-medium">{error}</p>
        </div>
      </div>
    );
  }

  return (
    <>
      {locationStatus === 'denied' && (
        <div className="absolute top-4 left-4 right-16 z-10 bg-warning/90 text-warning-foreground rounded-lg p-3 shadow-lg">
          <div className="flex items-center gap-2">
            <MapPin className="h-4 w-4 flex-shrink-0" />
            <p className="text-sm">
              Localização bloqueada. Habilite nas configurações do navegador para usar sua posição real.
            </p>
          </div>
        </div>
      )}
      <div ref={mapContainer} className="absolute inset-0" />
    </>
  );
});

MapView.displayName = 'MapView';

export default MapView;
