import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { useProfile } from '@/hooks/useProfile';
import MapView from '@/components/Map/MapView';
import MapHeader from '@/components/Header/MapHeader';
import DestinationCard from '@/components/Map/DestinationCard';
import QuickAlertButton from '@/components/Map/QuickAlertButton';
import Sidebar from '@/components/Sidebar/Sidebar';
import { motion, AnimatePresence } from 'framer-motion';
import { AlertTriangle, X } from 'lucide-react';
import { Button } from '@/components/ui/button';

const MAPBOX_TOKEN = 'YOUR_MAPBOX_TOKEN'; // Users need to add their token

const Index: React.FC = () => {
  const navigate = useNavigate();
  const { user, loading } = useAuth();
  const { isVehicleConfigured, isLoading: profileLoading } = useProfile();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [userLocation, setUserLocation] = useState<{ lat: number; lng: number } | undefined>();
  const [showVehicleWarning, setShowVehicleWarning] = useState(false);
  const [mapboxToken, setMapboxToken] = useState(MAPBOX_TOKEN);
  const [showTokenInput, setShowTokenInput] = useState(MAPBOX_TOKEN === 'YOUR_MAPBOX_TOKEN');

  // Redirect to auth if not logged in
  useEffect(() => {
    if (!loading && !user) {
      navigate('/auth');
    }
  }, [user, loading, navigate]);

  // Show vehicle warning if not configured
  useEffect(() => {
    if (!profileLoading && user && !isVehicleConfigured) {
      setShowVehicleWarning(true);
    }
  }, [profileLoading, user, isVehicleConfigured]);

  if (loading || profileLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <motion.div
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          className="text-center"
        >
          <div className="text-4xl mb-4">🚛</div>
          <p className="text-muted-foreground">Carregando Rota Gigante...</p>
        </motion.div>
      </div>
    );
  }

  if (!user) {
    return null;
  }

  return (
    <div className="relative h-screen w-screen overflow-hidden bg-background">
      {/* Mapbox Token Input */}
      {showTokenInput && (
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
      {!showTokenInput && (
        <MapView
          accessToken={mapboxToken}
          onLocationUpdate={setUserLocation}
        />
      )}

      {/* Header */}
      <MapHeader onMenuClick={() => setSidebarOpen(true)} />

      {/* Quick Alert Button */}
      <QuickAlertButton userLocation={userLocation} />

      {/* Destination Card */}
      <DestinationCard />

      {/* Sidebar */}
      <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />

      {/* Vehicle Warning */}
      <AnimatePresence>
        {showVehicleWarning && (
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
  );
};

export default Index;
