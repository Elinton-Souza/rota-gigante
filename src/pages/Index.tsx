import React, { useState, useEffect, useCallback, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { useProfile } from '@/hooks/useProfile';
import MapView, { MapViewHandle } from '@/components/Map/MapView';
import MapHeader from '@/components/Header/MapHeader';
import DestinationCard from '@/components/Map/DestinationCard';
import QuickAlertButton from '@/components/Map/QuickAlertButton';
import Sidebar from '@/components/Sidebar/Sidebar';
import SplashScreen from '@/components/SplashScreen';
import RestrictionAlert, { RestrictionData } from '@/components/Map/RestrictionAlert';
import NavigationView from '@/components/Navigation/NavigationView';
import { NavigationRoute } from '@/hooks/useNavigation';
import { motion, AnimatePresence } from 'framer-motion';
import { AlertTriangle, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { toast } from 'sonner';

const Index: React.FC = () => {
  const navigate = useNavigate();
  const { user, loading } = useAuth();
  const { profile, isVehicleConfigured, isLoading: profileLoading } = useProfile();
  const mapRef = useRef<MapViewHandle>(null);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [userLocation, setUserLocation] = useState<{ lat: number; lng: number } | undefined>();
  const [showVehicleWarning, setShowVehicleWarning] = useState(false);
  const [showSplash, setShowSplash] = useState(true);
  const [currentRestriction, setCurrentRestriction] = useState<RestrictionData | null>(null);
  const [isNavigating, setIsNavigating] = useState(false);
  const [currentRoute, setCurrentRoute] = useState<NavigationRoute | null>(null);

  // Redirect to auth if not logged in
  useEffect(() => {
    if (!loading && !user) {
      navigate('/auth');
    }
  }, [user, loading, navigate]);

  // Show vehicle warning if not configured
  useEffect(() => {
    if (!profileLoading && user && !isVehicleConfigured && !showSplash) {
      setShowVehicleWarning(true);
    }
  }, [profileLoading, user, isVehicleConfigured, showSplash]);

  const handleStartNavigation = useCallback((route: NavigationRoute) => {
    setCurrentRoute(route);
    setIsNavigating(true);
    
    // Draw route on map (for fallback view)
    if (mapRef.current) {
      mapRef.current.drawRoute(route.geometry);
    }

    // Check for potential restrictions based on vehicle config
    if (profile && isVehicleConfigured) {
      const vehicleHeight = profile.vehicle_height || 0;
      if (vehicleHeight > 4.0) {
        setTimeout(() => {
          setCurrentRestriction({
            type: 'height',
            limit: 4.0,
            vehicleValue: vehicleHeight,
            distance: 850,
            description: `Ponte com altura máxima de 4.00m detectada. Seu veículo tem ${vehicleHeight}m.`,
          });
        }, 2000);
      }
    }
  }, [profile, isVehicleConfigured]);

  const handleStopNavigation = useCallback(() => {
    setIsNavigating(false);
    setCurrentRoute(null);
    setCurrentRestriction(null);
    
    if (mapRef.current) {
      mapRef.current.clearRoute();
    }
  }, []);

  const handleRecalculateRoute = useCallback(() => {
    toast.info('Recalculando rota...');
    // In production, this would trigger a new route calculation
    setCurrentRestriction(null);
  }, []);

  if (loading || profileLoading) {
    return null;
  }

  if (!user) {
    return null;
  }

  // Show NavigationView when navigating
  if (isNavigating && currentRoute) {
    return (
      <NavigationView
        route={currentRoute}
        onStopNavigation={handleStopNavigation}
        onRecalculateRoute={handleRecalculateRoute}
      />
    );
  }

  return (
    <>
      {/* Splash Screen */}
      {showSplash && (
        <SplashScreen onComplete={() => setShowSplash(false)} minDuration={2500} />
      )}

      <div className="relative h-screen w-screen overflow-hidden bg-background">
        {/* Map */}
        {!showSplash && (
          <MapView
            ref={mapRef}
            onLocationUpdate={setUserLocation}
          />
        )}

        {/* Restriction Alert */}
        {!showSplash && (
          <RestrictionAlert
            restriction={currentRestriction}
            onRecalculate={handleRecalculateRoute}
            onDismiss={() => setCurrentRestriction(null)}
          />
        )}

        {/* Header */}
        {!showSplash && <MapHeader onMenuClick={() => setSidebarOpen(true)} />}

        {/* Quick Alert Button */}
        {!showSplash && <QuickAlertButton userLocation={userLocation} />}

        {/* Destination Card */}
        {!showSplash && (
          <DestinationCard 
            onStartNavigation={handleStartNavigation}
            onStopNavigation={handleStopNavigation}
            userLocation={userLocation}
          />
        )}

        {/* Sidebar */}
        <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />

        {/* Vehicle Warning */}
        <AnimatePresence>
          {showVehicleWarning && !showSplash && !currentRestriction && (
            <motion.div
              initial={{ opacity: 0, y: -20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="absolute top-20 left-4 right-4 z-20"
            >
              <div className="bg-warning text-warning-foreground rounded-xl p-4 shadow-lg flex items-start gap-3">
                <AlertTriangle className="h-5 w-5 flex-shrink-0 mt-0.5" />
                <div className="flex-1">
                  <p className="font-semibold">Configure seu veículo</p>
                  <p className="text-sm opacity-90">
                    Adicione as dimensões do seu caminhão para rotas otimizadas.
                  </p>
                  <Button
                    variant="ghost"
                    size="sm"
                    className="mt-2 text-warning-foreground hover:bg-warning-foreground/10"
                    onClick={() => {
                      setShowVehicleWarning(false);
                      navigate('/vehicle');
                    }}
                  >
                    Configurar agora
                  </Button>
                </div>
                <button
                  onClick={() => setShowVehicleWarning(false)}
                  className="text-warning-foreground/70 hover:text-warning-foreground"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </>
  );
};

export default Index;
