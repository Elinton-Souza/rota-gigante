import { useState, useEffect, useCallback } from 'react';

interface UserLocation {
  lat: number;
  lng: number;
}

interface UseUserLocationOptions {
  enableHighAccuracy?: boolean;
  enabled?: boolean;
}

interface UseUserLocationResult {
  location: UserLocation | undefined;
  error: string | null;
  isLoading: boolean;
  refresh: () => void;
}

export const useUserLocation = (options: UseUserLocationOptions = {}): UseUserLocationResult => {
  const { enableHighAccuracy = true, enabled = true } = options;
  
  const [location, setLocation] = useState<UserLocation | undefined>();
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const updateLocation = useCallback((position: GeolocationPosition) => {
    setLocation({
      lat: position.coords.latitude,
      lng: position.coords.longitude,
    });
    setError(null);
    setIsLoading(false);
  }, []);

  const handleError = useCallback((err: GeolocationPositionError) => {
    let message = 'Erro ao obter localização';
    switch (err.code) {
      case err.PERMISSION_DENIED:
        message = 'Permissão de localização negada';
        break;
      case err.POSITION_UNAVAILABLE:
        message = 'Localização indisponível';
        break;
      case err.TIMEOUT:
        message = 'Tempo esgotado ao obter localização';
        break;
    }
    setError(message);
    setIsLoading(false);
  }, []);

  const refresh = useCallback(() => {
    if (!navigator.geolocation) {
      setError('Geolocalização não suportada');
      setIsLoading(false);
      return;
    }

    setIsLoading(true);
    navigator.geolocation.getCurrentPosition(updateLocation, handleError, {
      enableHighAccuracy,
      timeout: 10000,
      maximumAge: 5000,
    });
  }, [enableHighAccuracy, updateLocation, handleError]);

  useEffect(() => {
    if (!enabled) {
      setIsLoading(false);
      return;
    }

    if (!navigator.geolocation) {
      setError('Geolocalização não suportada');
      setIsLoading(false);
      return;
    }

    // Get initial position
    navigator.geolocation.getCurrentPosition(updateLocation, handleError, {
      enableHighAccuracy,
      timeout: 10000,
      maximumAge: 5000,
    });

    // Watch position for updates
    const watchId = navigator.geolocation.watchPosition(
      updateLocation,
      handleError,
      {
        enableHighAccuracy,
        timeout: 15000,
        maximumAge: 3000,
      }
    );

    return () => {
      navigator.geolocation.clearWatch(watchId);
    };
  }, [enabled, enableHighAccuracy, updateLocation, handleError]);

  return { location, error, isLoading, refresh };
};
