import React, { useRef, useEffect, useCallback, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Volume2, VolumeX, RotateCcw } from 'lucide-react';
import { Button } from '@/components/ui/button';
import MapView, { MapViewHandle } from '@/components/Map/MapView';
import AlertMapMarkers from '@/components/Map/AlertMapMarkers';
import NextInstruction from './NextInstruction';
import AlertsBar from './AlertsBar';
import NavigationStats from './NavigationStats';
import Speedometer from './Speedometer';
import StopNavigationDialog from './StopNavigationDialog';
import { useNavigation, NavigationRoute } from '@/hooks/useNavigation';
import { useNearbyAlerts } from '@/hooks/useNearbyAlerts';
import { useVoiceNavigation, getAnnouncementThresholds } from '@/hooks/useVoiceNavigation';
import { toast } from 'sonner';

interface NavigationViewProps {
  route: NavigationRoute;
  onStopNavigation: () => void;
  onRecalculateRoute: (userPosition: { lat: number; lng: number }) => Promise<NavigationRoute | null>;
}

const NavigationView: React.FC<NavigationViewProps> = ({
  route,
  onStopNavigation,
  onRecalculateRoute,
}) => {
  const mapRef = useRef<MapViewHandle>(null);
  const [isMuted, setIsMuted] = useState(false);
  const [isRecalculating, setIsRecalculating] = useState(false);
  const [showStopDialog, setShowStopDialog] = useState(false);
  const [mapInstance, setMapInstance] = useState<mapboxgl.Map | null>(null);
  
  // Tracking refs for announcements
  const lastStepIndexRef = useRef<number>(-1);
  const announcedAlertsRef = useRef<Set<string>>(new Set());
  const hasAutoRecalculatedRef = useRef<boolean>(false);
  const announcedDistancesRef = useRef<Map<number, Set<number>>>(new Map());
  const hasAnnouncedRouteStartRef = useRef<boolean>(false);
  const hasAnnouncedArrivalRef = useRef<boolean>(false);
  const lastSpeedWarningRef = useRef<number>(0);
  const lastProgressAnnouncementRef = useRef<number>(0);
  
  // Constants
  const SPEED_WARNING_COOLDOWN = 30000; // 30 seconds
  const SPEED_WARNING_TOLERANCE = 5; // km/h
  const PROGRESS_INTERVAL = 600000; // 10 minutes
  
  const {
    isActive,
    startNavigation,
    stopNavigation,
    updateRoute,
    distanceRemaining,
    durationRemaining,
    eta,
    currentSpeed,
    currentSpeedLimit,
    userPosition,
    isOffRoute,
    getCurrentStep,
    getNextStep,
  } = useNavigation();

  // Get route coordinates for alert filtering
  const routeCoordinates = route.geometry.coordinates as [number, number][];

  const { alerts: alertsAhead, refetch: refetchAlerts } = useNearbyAlerts({
    userPosition,
    routeCoordinates,
    maxDistance: 10000, // 10km
    enabled: isActive,
  });

  // Voice navigation with all new functions
  const { 
    speakInstruction, 
    speakAlert, 
    speakRouteStart,
    speakSpeedWarning,
    speakProgress,
    speakRecalculating,
    speakArrival,
    stop: stopVoice, 
    isSpeaking 
  } = useVoiceNavigation({
    enabled: !isMuted,
    onError: (error) => {
      console.error('Voice navigation error:', error);
    },
  });

  // Get current navigation state
  const currentStep = getCurrentStep();
  const nextStep = getNextStep();
  const distanceToNextManeuver = currentStep?.distance || 0;

  // Set map instance when ready
  const handleMapReady = useCallback(() => {
    if (mapRef.current) {
      setMapInstance(mapRef.current.getMap());
    }
  }, []);

  // Announce route start when navigation begins
  useEffect(() => {
    if (isActive && route && !isMuted && !hasAnnouncedRouteStartRef.current) {
      const timer = setTimeout(() => {
        speakRouteStart(route.distance, route.duration, route.destination.name);
        hasAnnouncedRouteStartRef.current = true;
      }, 1500);
      return () => clearTimeout(timer);
    }
  }, [isActive, route, isMuted, speakRouteStart]);

  // Smart maneuver announcements with adaptive thresholds
  useEffect(() => {
    if (!currentStep || isMuted) return;

    const stepIndex = route.steps.findIndex(s => s === currentStep);
    
    // Reset tracking when step changes
    if (stepIndex !== lastStepIndexRef.current) {
      lastStepIndexRef.current = stepIndex;
      // Clear old steps from tracking
      announcedDistancesRef.current.forEach((_, key) => {
        if (key < stepIndex) {
          announcedDistancesRef.current.delete(key);
        }
      });
    }

    // Get adaptive thresholds for this step
    const thresholds = getAnnouncementThresholds(currentStep.distance);
    
    // Initialize tracking for this step if needed
    if (!announcedDistancesRef.current.has(stepIndex)) {
      announcedDistancesRef.current.set(stepIndex, new Set());
    }
    const announced = announcedDistancesRef.current.get(stepIndex)!;
    
    // Find threshold to announce
    for (const threshold of thresholds) {
      if (distanceToNextManeuver <= threshold && !announced.has(threshold)) {
        announced.add(threshold);
        speakInstruction(
          currentStep.maneuver.type,
          currentStep.maneuver.modifier,
          distanceToNextManeuver,
          currentStep.name
        );
        break; // Only one announcement per cycle
      }
    }
  }, [currentStep, distanceToNextManeuver, isMuted, speakInstruction, route.steps]);

  // Detect and announce arrival
  useEffect(() => {
    if (!currentStep || isMuted || hasAnnouncedArrivalRef.current) return;
    
    if (currentStep.maneuver.type === 'arrive' && distanceToNextManeuver < 50) {
      hasAnnouncedArrivalRef.current = true;
      speakArrival(currentStep.maneuver.modifier);
    }
  }, [currentStep, distanceToNextManeuver, isMuted, speakArrival]);

  // Speed warning when exceeding limit
  useEffect(() => {
    if (isMuted || !currentSpeedLimit || currentSpeed <= 0) return;
    
    const now = Date.now();
    
    if (currentSpeed > currentSpeedLimit + SPEED_WARNING_TOLERANCE) {
      if (now - lastSpeedWarningRef.current > SPEED_WARNING_COOLDOWN) {
        lastSpeedWarningRef.current = now;
        speakSpeedWarning(currentSpeed, currentSpeedLimit);
      }
    }
  }, [currentSpeed, currentSpeedLimit, isMuted, speakSpeedWarning]);

  // Periodic progress announcements
  useEffect(() => {
    if (isMuted || !eta || distanceRemaining <= 500) return;
    
    const now = Date.now();
    if (now - lastProgressAnnouncementRef.current > PROGRESS_INTERVAL) {
      lastProgressAnnouncementRef.current = now;
      speakProgress(distanceRemaining, eta);
    }
  }, [distanceRemaining, eta, isMuted, speakProgress]);

  // Announce alerts ahead
  useEffect(() => {
    if (isMuted || !alertsAhead.length) return;

    alertsAhead.forEach(alert => {
      const alertKey = `${alert.id}-${Math.floor(alert.distance / 1000)}`; // Re-announce every km
      if (!announcedAlertsRef.current.has(alertKey) && alert.distance <= 5000) {
        announcedAlertsRef.current.add(alertKey);
        speakAlert(alert.alert_type as string, alert.distance);
      }
    });
  }, [alertsAhead, isMuted, speakAlert]);

  // Start navigation when component mounts
  useEffect(() => {
    startNavigation(route);
    
    // Reset announcement tracking
    hasAnnouncedRouteStartRef.current = false;
    hasAnnouncedArrivalRef.current = false;
    announcedDistancesRef.current.clear();
    lastProgressAnnouncementRef.current = Date.now();
    
    // Draw route on map after map is ready
    const timer = setTimeout(() => {
      if (mapRef.current) {
        mapRef.current.drawRoute(route.geometry);
      }
    }, 500);

    return () => {
      clearTimeout(timer);
      stopNavigation();
      stopVoice();
    };
  }, [route]);

  // Handle automatic recalculation when off-route
  const handleRecalculate = useCallback(async () => {
    if (!userPosition || isRecalculating) return;
    
    setIsRecalculating(true);
    hasAutoRecalculatedRef.current = true;
    
    // Announce recalculation
    if (!isMuted) {
      speakRecalculating();
    }
    
    try {
      toast.loading('Recalculando rota...', { id: 'recalculating' });
      
      const newRoute = await onRecalculateRoute(userPosition);
      
      if (newRoute) {
        updateRoute(newRoute);
        
        // Reset announcement tracking for new route
        announcedDistancesRef.current.clear();
        lastStepIndexRef.current = -1;
        
        // Redraw route on map
        if (mapRef.current) {
          mapRef.current.clearRoute();
          mapRef.current.drawRoute(newRoute.geometry);
        }
        
        toast.success('Rota recalculada!', { id: 'recalculating' });
      } else {
        toast.error('Não foi possível recalcular a rota', { id: 'recalculating' });
      }
    } catch (error) {
      console.error('Recalculation error:', error);
      toast.error('Erro ao recalcular rota', { id: 'recalculating' });
    } finally {
      setIsRecalculating(false);
    }
  }, [userPosition, isRecalculating, onRecalculateRoute, updateRoute, isMuted, speakRecalculating]);

  // Handle off-route detection - automatic recalculation
  useEffect(() => {
    if (isOffRoute && userPosition && !isRecalculating && !hasAutoRecalculatedRef.current) {
      // Auto-recalculate after brief delay to confirm off-route
      const timer = setTimeout(() => {
        handleRecalculate();
      }, 1000);
      
      return () => clearTimeout(timer);
    }
    
    // Reset auto-recalculate flag when back on route
    if (!isOffRoute) {
      hasAutoRecalculatedRef.current = false;
    }
  }, [isOffRoute, userPosition, isRecalculating, handleRecalculate]);

  const handleStopRequest = useCallback(() => {
    setShowStopDialog(true);
  }, []);

  const handleConfirmStop = useCallback(() => {
    setShowStopDialog(false);
    stopNavigation();
    stopVoice();
    onStopNavigation();
  }, [stopNavigation, stopVoice, onStopNavigation]);

  const handleToggleMute = useCallback(() => {
    setIsMuted(prev => {
      if (!prev) {
        stopVoice();
      }
      return !prev;
    });
  }, [stopVoice]);

  const handleManualRecalculate = useCallback(() => {
    if (userPosition) {
      handleRecalculate();
    }
  }, [userPosition, handleRecalculate]);

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 bg-background flex flex-col"
    >
      {/* Header with controls */}
      <div className="absolute top-0 left-0 right-0 z-20 safe-area-top">
        <div className="flex items-center justify-between p-4">
          <Button
            variant="secondary"
            size="icon"
            className="h-12 w-12 rounded-full shadow-lg touch-target"
            onClick={handleStopRequest}
          >
            <X className="h-6 w-6" />
          </Button>

          <div className="flex gap-3">
            <Button
              variant="secondary"
              size="icon"
              className={`h-12 w-12 rounded-full shadow-lg touch-target ${isSpeaking ? 'ring-2 ring-primary animate-pulse' : ''}`}
              onClick={handleToggleMute}
            >
              {isMuted ? <VolumeX className="h-6 w-6" /> : <Volume2 className="h-6 w-6" />}
            </Button>

            <Button
              variant="secondary"
              size="icon"
              className={`h-12 w-12 rounded-full shadow-lg touch-target ${isRecalculating ? 'animate-spin' : ''}`}
              onClick={handleManualRecalculate}
              disabled={isRecalculating || !userPosition}
            >
              <RotateCcw className="h-6 w-6" />
            </Button>
          </div>
        </div>

        {/* Next Instruction Card */}
        {currentStep && (
          <div className="px-4 pb-4">
            <NextInstruction
              instruction={currentStep.instruction}
              distance={distanceToNextManeuver}
              streetName={currentStep.name}
              maneuverType={currentStep.maneuver.type}
              maneuverModifier={currentStep.maneuver.modifier}
            />

            {/* Show next step preview */}
            {nextStep && (
              <div className="mt-2">
                <NextInstruction
                  instruction={nextStep.instruction}
                  distance={nextStep.distance}
                  streetName={nextStep.name}
                  maneuverType={nextStep.maneuver.type}
                  maneuverModifier={nextStep.maneuver.modifier}
                  isNextStep
                />
              </div>
            )}
          </div>
        )}
      </div>

      {/* Map */}
      <div className="flex-1 relative">
        <MapView
          ref={mapRef}
          onLocationUpdate={() => {
            // Location updates handled by useNavigation
          }}
          onMapReady={handleMapReady}
        />

        {/* Alert markers on map */}
        <AlertMapMarkers 
          map={mapInstance} 
          alerts={alertsAhead}
        />

        {/* Speedometer - positioned bottom left of map */}
        <div className="absolute bottom-4 left-4 z-10">
          <Speedometer
            currentSpeed={currentSpeed}
            speedLimit={currentSpeedLimit ?? undefined}
          />
        </div>

        {/* Off-route indicator */}
        <AnimatePresence>
          {isOffRoute && (
            <motion.div
              initial={{ opacity: 0, y: -20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="absolute top-1/2 left-4 right-4 bg-warning text-warning-foreground rounded-xl p-4 shadow-lg"
            >
              <p className="font-semibold text-center">
                ⚠️ Você saiu da rota
              </p>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Bottom Section */}
      <div className="safe-area-bottom">
        {/* Alerts Bar */}
        <AlertsBar alerts={alertsAhead} onRefresh={refetchAlerts} />

        {/* Navigation Stats */}
        <NavigationStats
          distanceRemaining={distanceRemaining}
          durationRemaining={durationRemaining}
          eta={eta}
          currentSpeed={currentSpeed}
          destinationName={route.destination.name}
        />

        {/* Stop Button */}
        <div className="p-4 bg-card border-t border-border">
          <Button
            variant="destructive"
            className="w-full h-14 text-base font-semibold rounded-xl touch-target"
            onClick={handleStopRequest}
          >
            Parar Navegação
          </Button>
        </div>
      </div>

      {/* Stop Navigation Confirmation Dialog */}
      <StopNavigationDialog
        open={showStopDialog}
        onOpenChange={setShowStopDialog}
        onConfirm={handleConfirmStop}
        distanceRemaining={distanceRemaining}
        durationRemaining={durationRemaining}
        destinationName={route.destination.name}
      />
    </motion.div>
  );
};

export default NavigationView;
