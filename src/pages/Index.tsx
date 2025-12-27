import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { useProfile } from '@/hooks/useProfile';
import MapView from '@/components/Map/MapView';
import MapHeader from '@/components/Header/MapHeader';
import DestinationCard from '@/components/Map/DestinationCard';
import QuickAlertButton from '@/components/Map/QuickAlertButton';
import Sidebar from '@/components/Sidebar/Sidebar';
import SplashScreen from '@/components/SplashScreen';
import RestrictionAlert, { RestrictionData } from '@/components/Map/RestrictionAlert';
import { motion, AnimatePresence } from 'framer-motion';
import { AlertTriangle, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { toast } from 'sonner';

const MAPBOX_TOKEN = 'YOUR_MAPBOX_TOKEN'; // Users need to add their token

const Index: React.FC = () => {
  const navigate = useNavigate();
  const { user, loading } = useAuth();
  const { profile, isVehicleConfigured, isLoading: profileLoading } = useProfile();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [userLocation, setUserLocation] = useState<{ lat: number; lng: number } | undefined>();
  const [showVehicleWarning, setShowVehicleWarning] = useState(false);
  const [mapboxToken, setMapboxToken] = useState(MAPBOX_TOKEN);
  const [showTokenInput, setShowTokenInput] = useState(MAPBOX_TOKEN === 'YOUR_MAPBOX_TOKEN');
  const [showSplash, setShowSplash] = useState(true);
  const [currentRestriction, setCurrentRestriction] = useState<RestrictionData | null>(null);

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

  // Simulate restriction detection (in real app, this would come from map routing)
  const simulateRestriction = useCallback(() => {
    if (profile && isVehicleConfigured) {
      // This is a simulation - in production, you would get this from Mapbox routing API
      // by checking truck restrictions along the route
      const mockRestriction: RestrictionData = {
        type: 'height',
        limit: 4.0,
        vehicleValue: profile.vehicle_height || 0,
        distance: 850,
        description: `Altura máxima permitida: 4.00m. Seu veículo tem ${profile.vehicle_height}m.`,
      };
      
      // Only show if vehicle exceeds limit
      if (mockRestriction.vehicleValue > mockRestriction.limit) {
        setCurrentRestriction(mockRestriction);
      }
    }
  }, [profile, isVehicleConfigured]);

  const handleRecalculateRoute = () => {
    toast.info('Recalculando rota para evitar a restrição...');
    setCurrentRestriction(null);
    // In production, this would trigger a new route calculation
    // with the restriction excluded
  };

  if (loading || profileLoading) {
    return null; // Splash screen handles this
  }

  if (!user) {
    return null;
  }

  return (
    <>
      {/* Splash Screen */}
      {showSplash && (
        <SplashScreen onComplete={() => setShowSplash(false)} minDuration={2500} />
      )}

      <div className="relative h-screen w-screen overflow-hidden bg-background">
        {/* Mapbox Token Input */}
        {showTokenInput && !showSplash && (
          <div className="absolute inset-0 z-50 flex items-center justify-center bg-background p-6">
            <div className="max-w-md w-full bg-card rounded-2xl shadow-xl p-6">
              <h2 className="text-xl font-bold mb-4 text-foreground">Configure o Mapbox</h2>
              <p className="text-sm text-muted-foreground mb-4">
                Para usar o mapa, você precisa de um token do Mapbox. 
                Crie uma conta em <a href="https://mapbox.com" target="_blank" rel="noopener noreferrer" className="text-primary underline">mapbox.com</a> e copie seu token público.
              </p>
              <input
                type="text"
                placeholder="pk.eyJ1Ijo..."
                className="w-full p-3 rounded-xl border border-border bg-secondary mb-4"
                value={mapboxToken === 'YOUR_MAPBOX_TOKEN' ? '' : mapboxToken}
                onChange={(e) => setMapboxToken(e.target.value)}
              />
              <Button
                variant="touch"
                className="w-full"
                onClick={() => {
                  if (mapboxToken && mapboxToken !== 'YOUR_MAPBOX_TOKEN') {
                    setShowTokenInput(false);
                  }
                }}
                disabled={!mapboxToken || mapboxToken === 'YOUR_MAPBOX_TOKEN'}
              >
                Continuar
              </Button>
            </div>
          </div>
        )}

        {/* Map */}
        {!showTokenInput && !showSplash && (
          <MapView
            accessToken={mapboxToken}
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
        {!showSplash && <DestinationCard />}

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

        {/* Demo Button for Restriction Alert */}
        {!showSplash && !showTokenInput && isVehicleConfigured && !currentRestriction && (
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="absolute bottom-40 right-4 z-10"
          >
            <Button
              variant="outline"
              size="sm"
              onClick={simulateRestriction}
              className="bg-card/90 backdrop-blur-sm text-xs"
            >
              Simular Alerta
            </Button>
          </motion.div>
        )}
      </div>
    </>
  );
};

export default Index;
