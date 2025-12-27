import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Search, Navigation, Clock, MapPin, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useDrivingTime } from '@/hooks/useDrivingTime';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';

interface RouteData {
  distance: number;
  duration: number;
  geometry: GeoJSON.LineString;
}

interface DestinationCardProps {
  onStartNavigation?: (route: RouteData) => void;
  onStopNavigation?: () => void;
  userLocation?: { lat: number; lng: number };
  vehicleConfig?: {
    height?: number | null;
    width?: number | null;
    weight?: number | null;
    length?: number | null;
  };
}

const DestinationCard: React.FC<DestinationCardProps> = ({ 
  onStartNavigation, 
  onStopNavigation,
  userLocation,
  vehicleConfig 
}) => {
  const [isExpanded, setIsExpanded] = useState(false);
  const [destination, setDestination] = useState('');
  const [isCalculating, setIsCalculating] = useState(false);
  const { isDriving, drivingMinutes, remainingMinutes, progress, isOvertime, startDriving, stopDriving } = useDrivingTime();

  const formatTime = (minutes: number) => {
    const hours = Math.floor(minutes / 60);
    const mins = minutes % 60;
    return `${hours}h ${mins.toString().padStart(2, '0')}m`;
  };

  const formatDistance = (meters: number) => {
    if (meters >= 1000) {
      return `${(meters / 1000).toFixed(1)} km`;
    }
    return `${Math.round(meters)} m`;
  };

  const formatDuration = (seconds: number) => {
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    if (hours > 0) {
      return `${hours}h ${minutes}min`;
    }
    return `${minutes}min`;
  };

  // Geocode destination using Mapbox Geocoding API via edge function
  const geocodeDestination = async (query: string): Promise<{ lat: number; lng: number } | null> => {
    // For demo, use some predefined locations
    const knownLocations: Record<string, { lat: number; lng: number }> = {
      'porto de santos': { lat: -23.9542, lng: -46.3339 },
      'porto de santos, sp': { lat: -23.9542, lng: -46.3339 },
      'terminal fernandópolis': { lat: -20.2839, lng: -50.2478 },
      'cd magazine luiza - louveira': { lat: -23.0867, lng: -46.9549 },
    };

    const normalized = query.toLowerCase().trim();
    if (knownLocations[normalized]) {
      return knownLocations[normalized];
    }

    // Default to a location if not found (in production, use geocoding API)
    toast.info('Usando localização aproximada para demonstração');
    return { lat: -23.5505, lng: -46.6333 }; // São Paulo
  };

  const calculateRoute = async () => {
    if (!destination || !userLocation) {
      toast.error('Aguarde a localização ser detectada');
      return;
    }

    setIsCalculating(true);

    try {
      const destCoords = await geocodeDestination(destination);
      if (!destCoords) {
        toast.error('Não foi possível encontrar o destino');
        return;
      }

      const { data, error } = await supabase.functions.invoke('truck-route', {
        body: {
          origin: userLocation,
          destination: destCoords,
          vehicleHeight: vehicleConfig?.height,
          vehicleWidth: vehicleConfig?.width,
          vehicleWeight: vehicleConfig?.weight,
          vehicleLength: vehicleConfig?.length,
        },
      });

      if (error) {
        console.error('Route calculation error:', error);
        toast.error('Erro ao calcular rota');
        return;
      }

      if (data.error) {
        toast.error(data.error);
        return;
      }

      toast.success(`Rota calculada: ${formatDistance(data.distance)} • ${formatDuration(data.duration)}`);
      
      startDriving();
      onStartNavigation?.({
        distance: data.distance,
        duration: data.duration,
        geometry: data.geometry,
      });
    } catch (err) {
      console.error('Failed to calculate route:', err);
      toast.error('Erro ao conectar com o servidor');
    } finally {
      setIsCalculating(false);
    }
  };

  const handleStopNavigation = () => {
    stopDriving();
    onStopNavigation?.();
  };

  return (
    <motion.div
      className="absolute bottom-0 left-0 right-0 z-10 safe-area-bottom"
      initial={{ y: 100 }}
      animate={{ y: 0 }}
      transition={{ type: 'spring', damping: 25, stiffness: 300 }}
    >
      <div className="glass rounded-t-3xl shadow-xl border-t border-border/50">
        {/* Handle */}
        <button
          onClick={() => setIsExpanded(!isExpanded)}
          className="w-full flex justify-center py-3"
        >
          <div className="w-12 h-1.5 bg-muted-foreground/30 rounded-full" />
        </button>

        {/* Driving Time Indicator */}
        {isDriving && (
          <div className="px-4 pb-3">
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center gap-2">
                <Clock className={`h-4 w-4 ${isOvertime ? 'text-destructive' : 'text-success'}`} />
                <span className="text-sm font-medium">
                  {isOvertime ? 'Descanso obrigatório!' : `Restam ${formatTime(remainingMinutes)}`}
                </span>
              </div>
              <span className="text-xs text-muted-foreground">
                Dirigindo há {formatTime(drivingMinutes)}
              </span>
            </div>
            <div className="h-2 bg-muted rounded-full overflow-hidden">
              <motion.div
                className={`h-full rounded-full ${
                  isOvertime ? 'bg-destructive' : progress > 75 ? 'bg-warning' : 'bg-success'
                }`}
                initial={{ width: 0 }}
                animate={{ width: `${Math.min(progress, 100)}%` }}
                transition={{ duration: 0.5 }}
              />
            </div>
          </div>
        )}

        {/* Main Content */}
        <div className="px-4 pb-4">
          {/* Search Input */}
          <div className="relative mb-4">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
            <Input
              type="text"
              placeholder="Para onde você vai?"
              value={destination}
              onChange={(e) => setDestination(e.target.value)}
              className="pl-12 h-14 text-base bg-secondary border-0 rounded-xl"
              disabled={isDriving}
            />
          </div>

          {/* Action Button */}
          {!isDriving ? (
            <Button
              variant="touch"
              className="w-full"
              onClick={calculateRoute}
              disabled={!destination || isCalculating || !userLocation}
            >
              {isCalculating ? (
                <>
                  <Loader2 className="h-5 w-5 animate-spin" />
                  Calculando rota...
                </>
              ) : (
                <>
                  <Navigation className="h-5 w-5" />
                  Iniciar Navegação
                </>
              )}
            </Button>
          ) : (
            <Button
              variant="touchWarning"
              className="w-full"
              onClick={handleStopNavigation}
            >
              <MapPin className="h-5 w-5" />
              Parar Navegação
            </Button>
          )}
        </div>

        {/* Expanded Content */}
        <AnimatePresence>
          {isExpanded && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.2 }}
              className="overflow-hidden"
            >
              <div className="px-4 pb-6 pt-2 border-t border-border/50">
                <h3 className="font-semibold mb-3 text-foreground">Destinos Recentes</h3>
                <div className="space-y-2">
                  {['Porto de Santos, SP', 'Terminal Fernandópolis', 'CD Magazine Luiza - Louveira'].map((place, i) => (
                    <button
                      key={i}
                      onClick={() => setDestination(place)}
                      disabled={isDriving}
                      className="w-full flex items-center gap-3 p-3 rounded-xl bg-secondary hover:bg-accent transition-colors text-left disabled:opacity-50"
                    >
                      <div className="h-10 w-10 rounded-full bg-muted flex items-center justify-center">
                        <MapPin className="h-5 w-5 text-muted-foreground" />
                      </div>
                      <span className="text-sm font-medium text-foreground">{place}</span>
                    </button>
                  ))}
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </motion.div>
  );
};

export default DestinationCard;
