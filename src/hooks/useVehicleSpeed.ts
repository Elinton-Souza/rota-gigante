import { useState, useEffect, useRef, useCallback } from 'react';

interface UseVehicleSpeedResult {
  speed: number; // km/h
  isStopped: boolean;
}

export const useVehicleSpeed = (): UseVehicleSpeedResult => {
  const [speed, setSpeed] = useState(0);
  const lastPosition = useRef<{ lat: number; lng: number; time: number } | null>(null);

  const calculateSpeed = useCallback((position: GeolocationPosition) => {
    // Prefer native speed if available
    if (position.coords.speed !== null && position.coords.speed >= 0) {
      setSpeed(position.coords.speed * 3.6); // m/s to km/h
      return;
    }

    // Fallback: calculate from position delta
    const now = Date.now();
    const { latitude, longitude } = position.coords;

    if (lastPosition.current) {
      const dt = (now - lastPosition.current.time) / 1000; // seconds
      if (dt > 0) {
        const dlat = latitude - lastPosition.current.lat;
        const dlng = longitude - lastPosition.current.lng;
        const distKm = Math.sqrt(dlat * dlat + dlng * dlng) * 111.32;
        setSpeed((distKm / dt) * 3600);
      }
    }

    lastPosition.current = { lat: latitude, lng: longitude, time: now };
  }, []);

  useEffect(() => {
    if (!navigator.geolocation) return;

    const watchId = navigator.geolocation.watchPosition(
      calculateSpeed,
      () => {}, // silently ignore errors
      { enableHighAccuracy: true, timeout: 15000, maximumAge: 3000 }
    );

    return () => navigator.geolocation.clearWatch(watchId);
  }, [calculateSpeed]);

  return { speed, isStopped: speed <= 5 };
};
