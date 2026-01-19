import { useState, useEffect, useCallback } from 'react';
import { supabase } from '@/integrations/supabase/client';
import type { Database } from '@/integrations/supabase/types';

type AlertType = Database['public']['Enums']['alert_type'];

export interface NearbyAlert {
  id: string;
  alert_type: AlertType;
  latitude: number;
  longitude: number;
  description: string | null;
  confirmations: number;
  distance: number; // Distance from user in meters
  created_at: string;
}

interface UseNearbyAlertsOptions {
  userPosition?: { lat: number; lng: number } | null;
  routeCoordinates?: [number, number][];
  maxDistance?: number; // Max distance in meters
  enabled?: boolean;
}

// Haversine formula to calculate distance between two points
const getDistance = (lat1: number, lon1: number, lat2: number, lon2: number): number => {
  const R = 6371000; // Earth radius in meters
  const dLat = (lat2 - lat1) * Math.PI / 180;
  const dLon = (lon2 - lon1) * Math.PI / 180;
  const a = Math.sin(dLat / 2) * Math.sin(dLat / 2) +
            Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
            Math.sin(dLon / 2) * Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
};

// Get minimum distance from a point to a route
const getMinDistanceToRoute = (lat: number, lng: number, routeCoords: [number, number][]): number => {
  let minDist = Infinity;
  for (const coord of routeCoords) {
    const dist = getDistance(lat, lng, coord[1], coord[0]);
    if (dist < minDist) minDist = dist;
  }
  return minDist;
};

export const useNearbyAlerts = ({
  userPosition,
  routeCoordinates,
  maxDistance = 5000, // 5km default
  enabled = true,
}: UseNearbyAlertsOptions) => {
  const [alerts, setAlerts] = useState<NearbyAlert[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Fetch alerts from database
  const fetchAlerts = useCallback(async () => {
    if (!enabled || !userPosition) return;

    setIsLoading(true);
    setError(null);

    try {
      const { data, error: fetchError } = await supabase
        .from('public_alerts')
        .select('*')
        .eq('is_active', true);

      if (fetchError) throw fetchError;

      if (!data) {
        setAlerts([]);
        return;
      }

      // Calculate distances and filter
      const alertsWithDistance: NearbyAlert[] = data
        .filter((alert): alert is typeof alert & { latitude: number; longitude: number } => 
          alert.latitude != null && alert.longitude != null
        )
        .map(alert => {
          // If we have route coordinates, calculate distance to route
          // Otherwise, calculate distance from user position
          let distance: number;
          
          if (routeCoordinates && routeCoordinates.length > 0) {
            distance = getMinDistanceToRoute(
              Number(alert.latitude),
              Number(alert.longitude),
              routeCoordinates
            );
          } else {
            distance = getDistance(
              userPosition.lat,
              userPosition.lng,
              Number(alert.latitude),
              Number(alert.longitude)
            );
          }

          return {
            id: alert.id!,
            alert_type: alert.alert_type!,
            latitude: Number(alert.latitude),
            longitude: Number(alert.longitude),
            description: alert.description,
            confirmations: alert.confirmations ?? 1,
            distance,
            created_at: alert.created_at!,
          };
        })
        .filter(alert => alert.distance <= maxDistance)
        .sort((a, b) => a.distance - b.distance);

      setAlerts(alertsWithDistance);
    } catch (err) {
      console.error('Error fetching alerts:', err);
      setError('Erro ao buscar alertas');
    } finally {
      setIsLoading(false);
    }
  }, [enabled, userPosition, routeCoordinates, maxDistance]);

  // Initial fetch and refetch on position change
  useEffect(() => {
    fetchAlerts();
  }, [fetchAlerts]);

  // Set up realtime subscription
  useEffect(() => {
    if (!enabled) return;

    const channel = supabase
      .channel('alerts-realtime')
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'alerts',
        },
        () => {
          // Refetch on any change
          fetchAlerts();
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [enabled, fetchAlerts]);

  // Get alerts by type
  const getAlertsByType = useCallback((type: AlertType): NearbyAlert[] => {
    return alerts.filter(alert => alert.alert_type === type);
  }, [alerts]);

  // Get alerts ahead on route (within a certain distance from user)
  const getAlertsAhead = useCallback((maxAheadDistance: number = 10000): NearbyAlert[] => {
    if (!userPosition) return [];
    
    return alerts.filter(alert => {
      const distFromUser = getDistance(
        userPosition.lat,
        userPosition.lng,
        alert.latitude,
        alert.longitude
      );
      return distFromUser <= maxAheadDistance;
    });
  }, [alerts, userPosition]);

  return {
    alerts,
    isLoading,
    error,
    refetch: fetchAlerts,
    getAlertsByType,
    getAlertsAhead,
  };
};
