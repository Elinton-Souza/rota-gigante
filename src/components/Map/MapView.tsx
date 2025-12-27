import React, { useEffect, useRef, useState } from 'react';
import mapboxgl from 'mapbox-gl';
import 'mapbox-gl/dist/mapbox-gl.css';
import { useTheme } from '@/contexts/ThemeContext';
import { AlertCircle } from 'lucide-react';

interface MapViewProps {
  accessToken: string;
  onLocationUpdate?: (coords: { lat: number; lng: number }) => void;
}

const MapView: React.FC<MapViewProps> = ({ accessToken, onLocationUpdate }) => {
  const mapContainer = useRef<HTMLDivElement>(null);
  const map = useRef<mapboxgl.Map | null>(null);
  const userMarker = useRef<mapboxgl.Marker | null>(null);
  const { actualTheme } = useTheme();
  const [error, setError] = useState<string | null>(null);

  // Default to São Paulo, Brazil
  const defaultCenter: [number, number] = [-46.6333, -23.5505];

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
      });

      // Handle location updates
      geolocateControl.on('geolocate', (e: any) => {
        const { longitude, latitude } = e.coords;
        onLocationUpdate?.({ lat: latitude, lng: longitude });
      });

      setError(null);
    } catch (err) {
      setError('Erro ao carregar o mapa. Verifique o token do Mapbox.');
    }

    return () => {
      map.current?.remove();
    };
  }, [accessToken, actualTheme]);

  // Update map style when theme changes
  useEffect(() => {
    if (!map.current) return;

    const style = actualTheme === 'dark'
      ? 'mapbox://styles/mapbox/navigation-night-v1'
      : 'mapbox://styles/mapbox/navigation-day-v1';

    map.current.setStyle(style);
  }, [actualTheme]);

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
    <div ref={mapContainer} className="absolute inset-0" />
  );
};

export default MapView;
