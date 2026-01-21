import { useState, useEffect, useCallback, useRef } from 'react';

export interface RouteStep {
  instruction: string;
  distance: number;
  duration: number;
  maneuver: {
    type: string;
    modifier?: string;
    bearing_after?: number;
    bearing_before?: number;
    location: [number, number];
  };
  name: string;
}

export interface MaxSpeedAnnotation {
  speed?: number;
  unit?: 'km/h' | 'mph';
  unknown?: boolean;
}

export interface NavigationRoute {
  distance: number;
  duration: number;
  geometry: GeoJSON.LineString;
  steps: RouteStep[];
  maxspeedAnnotations?: MaxSpeedAnnotation[];
  destination: {
    name: string;
    coordinates: { lat: number; lng: number };
  };
}

export interface NavigationState {
  isActive: boolean;
  route: NavigationRoute | null;
  currentStepIndex: number;
  distanceRemaining: number;
  durationRemaining: number;
  eta: Date | null;
  currentSpeed: number;
  currentSpeedLimit: number | null;
  userHeading: number;
  userPosition: { lat: number; lng: number } | null;
  isOffRoute: boolean;
  offRouteCount: number;
}

const RECALCULATE_DISTANCE_THRESHOLD = 50; // meters
const OFF_ROUTE_CONFIRM_COUNT = 3; // Number of consecutive off-route readings to confirm

export const useNavigation = () => {
  const [state, setState] = useState<NavigationState>({
    isActive: false,
    route: null,
    currentStepIndex: 0,
    distanceRemaining: 0,
    durationRemaining: 0,
    eta: null,
    currentSpeed: 0,
    currentSpeedLimit: null,
    userHeading: 0,
    userPosition: null,
    isOffRoute: false,
    offRouteCount: 0,
  });

  const watchIdRef = useRef<number | null>(null);
  const lastPositionRef = useRef<{ lat: number; lng: number; time: number } | null>(null);
  const offRouteCounterRef = useRef<number>(0);

  // Calculate distance between two points (Haversine formula)
  const getDistance = useCallback((lat1: number, lon1: number, lat2: number, lon2: number): number => {
    const R = 6371000; // Earth radius in meters
    const dLat = (lat2 - lat1) * Math.PI / 180;
    const dLon = (lon2 - lon1) * Math.PI / 180;
    const a = Math.sin(dLat / 2) * Math.sin(dLat / 2) +
              Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
              Math.sin(dLon / 2) * Math.sin(dLon / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return R * c;
  }, []);

  // Find distance to nearest point on route
  const getDistanceToRoute = useCallback((userPos: { lat: number; lng: number }, routeCoords: [number, number][]): number => {
    let minDistance = Infinity;
    for (const coord of routeCoords) {
      const dist = getDistance(userPos.lat, userPos.lng, coord[1], coord[0]);
      if (dist < minDistance) {
        minDistance = dist;
      }
    }
    return minDistance;
  }, [getDistance]);

  // Find nearest segment index on route for speed limit lookup
  const findNearestSegmentIndex = useCallback((
    userPos: { lat: number; lng: number },
    routeCoords: [number, number][]
  ): number => {
    let minDistance = Infinity;
    let nearestIndex = 0;
    
    for (let i = 0; i < routeCoords.length - 1; i++) {
      const [lng1, lat1] = routeCoords[i];
      const [lng2, lat2] = routeCoords[i + 1];
      
      // Calculate distance to midpoint of segment
      const midLat = (lat1 + lat2) / 2;
      const midLng = (lng1 + lng2) / 2;
      const dist = getDistance(userPos.lat, userPos.lng, midLat, midLng);
      
      if (dist < minDistance) {
        minDistance = dist;
        nearestIndex = i;
      }
    }
    
    return nearestIndex;
  }, [getDistance]);

  // Update navigation state based on user position
  const updateNavigationState = useCallback((position: GeolocationPosition) => {
    setState(prev => {
      if (!prev.isActive || !prev.route) return prev;

      const userPos = {
        lat: position.coords.latitude,
        lng: position.coords.longitude,
      };

      // Calculate speed
      let speed = 0;
      if (position.coords.speed != null && position.coords.speed >= 0) {
        speed = position.coords.speed * 3.6; // m/s to km/h
      } else if (lastPositionRef.current) {
        const timeDiff = (Date.now() - lastPositionRef.current.time) / 1000;
        if (timeDiff > 0) {
          const dist = getDistance(
            lastPositionRef.current.lat,
            lastPositionRef.current.lng,
            userPos.lat,
            userPos.lng
          );
          speed = (dist / timeDiff) * 3.6;
        }
      }

      lastPositionRef.current = { ...userPos, time: Date.now() };

      // Get heading
      const heading = position.coords.heading ?? prev.userHeading;

      // Check if off route with confirmation counter
      const routeCoords = prev.route.geometry.coordinates as [number, number][];
      const distanceToRoute = getDistanceToRoute(userPos, routeCoords);
      const currentlyOffRoute = distanceToRoute > RECALCULATE_DISTANCE_THRESHOLD;
      
      // Increment or reset off-route counter
      let newOffRouteCount = prev.offRouteCount;
      if (currentlyOffRoute) {
        newOffRouteCount = Math.min(prev.offRouteCount + 1, OFF_ROUTE_CONFIRM_COUNT);
      } else {
        newOffRouteCount = 0;
      }
      
      // Only confirm off-route after consecutive readings
      const isOffRoute = newOffRouteCount >= OFF_ROUTE_CONFIRM_COUNT;

      // Calculate current speed limit from route annotations
      let currentSpeedLimit: number | null = null;
      if (prev.route.maxspeedAnnotations?.length) {
        const segmentIndex = findNearestSegmentIndex(userPos, routeCoords);
        const annotation = prev.route.maxspeedAnnotations[segmentIndex];
        
        if (annotation && !annotation.unknown && annotation.speed) {
          // Convert mph to km/h if needed
          currentSpeedLimit = annotation.unit === 'mph' 
            ? Math.round(annotation.speed * 1.60934)
            : annotation.speed;
        }
      }

      // Find current step based on position
      let currentStepIndex = prev.currentStepIndex;
      const steps = prev.route.steps;
      
      for (let i = currentStepIndex; i < steps.length; i++) {
        const stepLocation = steps[i].maneuver.location;
        const distToStep = getDistance(userPos.lat, userPos.lng, stepLocation[1], stepLocation[0]);
        
        if (distToStep < 30) { // Within 30m of step
          currentStepIndex = i;
          break;
        }
      }

      // Calculate remaining distance (simplified - from current step)
      let distanceRemaining = 0;
      for (let i = currentStepIndex; i < steps.length; i++) {
        distanceRemaining += steps[i].distance;
      }

      // Calculate remaining duration based on distance and average speed
      const avgSpeed = speed > 5 ? speed : 50; // Use current speed or default 50 km/h
      const durationRemaining = (distanceRemaining / 1000) / avgSpeed * 3600; // in seconds

      // Calculate ETA
      const eta = new Date(Date.now() + durationRemaining * 1000);

      return {
        ...prev,
        userPosition: userPos,
        userHeading: heading,
        currentSpeed: Math.round(speed),
        currentSpeedLimit,
        currentStepIndex,
        distanceRemaining,
        durationRemaining,
        eta,
        isOffRoute,
        offRouteCount: newOffRouteCount,
      };
    });
  }, [getDistance, getDistanceToRoute, findNearestSegmentIndex]);

  // Start navigation with route
  const startNavigation = useCallback((route: NavigationRoute) => {
    const now = Date.now();
    const eta = new Date(now + route.duration * 1000);

    offRouteCounterRef.current = 0;

    setState({
      isActive: true,
      route,
      currentStepIndex: 0,
      distanceRemaining: route.distance,
      durationRemaining: route.duration,
      eta,
      currentSpeed: 0,
      currentSpeedLimit: null,
      userHeading: 0,
      userPosition: null,
      isOffRoute: false,
      offRouteCount: 0,
    });

    // Start watching position
    if ('geolocation' in navigator) {
      watchIdRef.current = navigator.geolocation.watchPosition(
        updateNavigationState,
        (error) => console.warn('Geolocation error:', error),
        {
          enableHighAccuracy: true,
          maximumAge: 1000,
          timeout: 10000,
        }
      );
    }
  }, [updateNavigationState]);

  // Update route (for recalculation)
  const updateRoute = useCallback((newRoute: NavigationRoute) => {
    offRouteCounterRef.current = 0;
    
    setState(prev => ({
      ...prev,
      route: newRoute,
      currentStepIndex: 0,
      distanceRemaining: newRoute.distance,
      durationRemaining: newRoute.duration,
      eta: new Date(Date.now() + newRoute.duration * 1000),
      isOffRoute: false,
      offRouteCount: 0,
    }));
  }, []);

  // Stop navigation
  const stopNavigation = useCallback(() => {
    if (watchIdRef.current != null) {
      navigator.geolocation.clearWatch(watchIdRef.current);
      watchIdRef.current = null;
    }

    lastPositionRef.current = null;

    setState({
      isActive: false,
      route: null,
      currentStepIndex: 0,
      distanceRemaining: 0,
      durationRemaining: 0,
      eta: null,
      currentSpeed: 0,
      currentSpeedLimit: null,
      userHeading: 0,
      userPosition: null,
      isOffRoute: false,
      offRouteCount: 0,
    });
  }, []);

  // Get current step
  const getCurrentStep = useCallback((): RouteStep | null => {
    if (!state.route || state.currentStepIndex >= state.route.steps.length) {
      return null;
    }
    return state.route.steps[state.currentStepIndex];
  }, [state.route, state.currentStepIndex]);

  // Get next step
  const getNextStep = useCallback((): RouteStep | null => {
    if (!state.route || state.currentStepIndex + 1 >= state.route.steps.length) {
      return null;
    }
    return state.route.steps[state.currentStepIndex + 1];
  }, [state.route, state.currentStepIndex]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (watchIdRef.current != null) {
        navigator.geolocation.clearWatch(watchIdRef.current);
      }
    };
  }, []);

  return {
    ...state,
    startNavigation,
    stopNavigation,
    updateRoute,
    getCurrentStep,
    getNextStep,
  };
};
