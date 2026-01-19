import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Search, Navigation, Clock, MapPin, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useDrivingTime } from '@/hooks/useDrivingTime';
import { useGeocode, GeocodeSuggestion } from '@/hooks/useGeocode';
import { NavigationRoute, RouteStep } from '@/hooks/useNavigation';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';

interface DestinationCardProps {
  onStartNavigation?: (route: NavigationRoute) => void;
  onStopNavigation?: () => void;
  userLocation?: { lat: number; lng: number };
}

const DestinationCard: React.FC<DestinationCardProps> = ({ 
  onStartNavigation, 
  onStopNavigation,
  userLocation,
}) => {
  const [isExpanded, setIsExpanded] = useState(false);
  const [selectedDestination, setSelectedDestination] = useState<GeocodeSuggestion | null>(null);
  const [isCalculating, setIsCalculating] = useState(false);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const { isDriving, drivingMinutes, remainingMinutes, progress, isOvertime, startDriving, stopDriving } = useDrivingTime();
  
  const { query, setQuery, suggestions, isLoading, clearSuggestions } = useGeocode({
    proximity: userLocation,
    debounceMs: 300,
  });

  const inputRef = useRef<HTMLInputElement>(null);
  const dropdownRef = useRef<HTMLDivElement>(null);

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        dropdownRef.current && 
        !dropdownRef.current.contains(event.target as Node) &&
        inputRef.current &&
        !inputRef.current.contains(event.target as Node)
      ) {
        setShowSuggestions(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Show suggestions when we have results and input is focused
  useEffect(() => {
    if (suggestions.length > 0 && query.length >= 2) {
      setShowSuggestions(true);
    }
  }, [suggestions, query]);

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

  const handleSelectSuggestion = (suggestion: GeocodeSuggestion) => {
    setSelectedDestination(suggestion);
    setQuery(suggestion.name);
    setShowSuggestions(false);
    clearSuggestions();
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setQuery(value);
    setSelectedDestination(null); // Clear selected when typing
    if (value.length >= 2) {
      setShowSuggestions(true);
    } else {
      setShowSuggestions(false);
    }
  };

  const handleInputFocus = () => {
    if (suggestions.length > 0 && query.length >= 2) {
      setShowSuggestions(true);
    }
  };

  const calculateRoute = async () => {
    if (!userLocation) {
      toast.error('Aguarde a localização ser detectada');
      return;
    }

    if (!selectedDestination) {
      toast.error('Selecione um destino da lista');
      return;
    }

    setIsCalculating(true);

    try {
      const { data, error } = await supabase.functions.invoke('truck-route', {
        body: {
          origin: userLocation,
          destination: selectedDestination.coordinates,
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
      
      // Build NavigationRoute with steps
      const navigationRoute: NavigationRoute = {
        distance: data.distance,
        duration: data.duration,
        geometry: data.geometry,
        steps: (data.steps || []).map((step: any): RouteStep => ({
          instruction: step.instruction || '',
          distance: step.distance || 0,
          duration: step.duration || 0,
          name: step.name || '',
          maneuver: {
            type: step.maneuver?.type || 'turn',
            modifier: step.maneuver?.modifier,
            bearing_after: step.maneuver?.bearing_after,
            bearing_before: step.maneuver?.bearing_before,
            location: step.maneuver?.location || [0, 0],
          },
        })),
        destination: {
          name: selectedDestination.name,
          coordinates: selectedDestination.coordinates,
        },
      };
      
      startDriving();
      onStartNavigation?.(navigationRoute);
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

  const getTypeIcon = (type: string) => {
    switch (type) {
      case 'poi':
        return '📍';
      case 'address':
        return '🏠';
      case 'locality':
      case 'place':
        return '🏙️';
      default:
        return '📌';
    }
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
          {/* Search Input with Suggestions */}
          <div className="relative mb-4">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground z-10" />
            {isLoading && (
              <Loader2 className="absolute right-4 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground animate-spin z-10" />
            )}
            <Input
              ref={inputRef}
              type="text"
              placeholder="Para onde você vai?"
              value={query}
              onChange={handleInputChange}
              onFocus={handleInputFocus}
              className="pl-12 pr-10 h-14 text-base bg-secondary border-0 rounded-xl"
              disabled={isDriving}
            />

            {/* Suggestions Dropdown */}
            <AnimatePresence>
              {showSuggestions && !isDriving && (
                <motion.div
                  ref={dropdownRef}
                  initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  transition={{ duration: 0.15 }}
                  className="absolute top-full left-0 right-0 mt-2 bg-card rounded-xl shadow-lg border border-border overflow-hidden z-20"
                >
                  {isLoading ? (
                    <div className="p-4 text-center text-muted-foreground text-sm">
                      <Loader2 className="h-4 w-4 animate-spin inline mr-2" />
                      Buscando...
                    </div>
                  ) : suggestions.length > 0 ? (
                    <ul className="max-h-64 overflow-y-auto">
                      {suggestions.map((suggestion) => (
                        <li key={suggestion.id}>
                          <button
                            onClick={() => handleSelectSuggestion(suggestion)}
                            className="w-full flex items-start gap-3 p-3 hover:bg-accent transition-colors text-left"
                          >
                            <span className="text-lg mt-0.5">{getTypeIcon(suggestion.type)}</span>
                            <div className="flex-1 min-w-0">
                              <p className="font-medium text-foreground truncate">{suggestion.name}</p>
                              <p className="text-xs text-muted-foreground truncate">{suggestion.fullAddress}</p>
                            </div>
                          </button>
                        </li>
                      ))}
                    </ul>
                  ) : query.length >= 2 ? (
                    <div className="p-4 text-center text-muted-foreground text-sm">
                      Nenhum resultado encontrado
                    </div>
                  ) : null}
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Action Button */}
          {!isDriving ? (
            <Button
              variant="touch"
              className="w-full"
              onClick={calculateRoute}
              disabled={!selectedDestination || isCalculating || !userLocation}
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
                <h3 className="font-semibold mb-3 text-foreground">Destinos Sugeridos</h3>
                <div className="space-y-2">
                  {['Porto de Santos', 'Campinas', 'Ribeirão Preto'].map((place, i) => (
                    <button
                      key={i}
                      onClick={() => {
                        setQuery(place);
                        setSelectedDestination(null);
                      }}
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
