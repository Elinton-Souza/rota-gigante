import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Search, Navigation, MapPin, Loader2, Truck, History, Building2, Calculator } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useGeocode, GeocodeSuggestion } from '@/hooks/useGeocode';
import { NavigationRoute, RouteStep } from '@/hooks/useNavigation';
import { useSuggestedDestinations } from '@/hooks/useSuggestedDestinations';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';
import { useNavigate } from 'react-router-dom';

interface DestinationSearchProps {
  onStartNavigation: (route: NavigationRoute) => void;
  userLocation?: { lat: number; lng: number };
  isLoadingLocation?: boolean;
  locationError?: string | null;
}

const DestinationSearch: React.FC<DestinationSearchProps> = ({
  onStartNavigation,
  userLocation,
  isLoadingLocation,
  locationError,
}) => {
  const [selectedDestination, setSelectedDestination] = useState<GeocodeSuggestion | null>(null);
  const [isCalculating, setIsCalculating] = useState(false);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [calculatedRoute, setCalculatedRoute] = useState<{ distance: number; destination: string } | null>(null);
  const navigate = useNavigate();

  // Photon API returns coordinates directly - debounce 500ms for rate limiting
  const { query, setQuery, suggestions, isLoading, clearSuggestions } = useGeocode({
    proximity: userLocation,
    debounceMs: 500,
  });

  const { 
    suggestions: suggestedDestinations, 
    isLoading: isLoadingSuggestions,
    saveToHistory 
  } = useSuggestedDestinations({
    userLocation,
    maxDistance: 300,
    limit: 3,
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

  // Show suggestions when we have results
  useEffect(() => {
    if (suggestions.length > 0 && query.length >= 2) {
      setShowSuggestions(true);
    }
  }, [suggestions, query]);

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

  // Photon API returns coordinates directly - no need for separate retrieve
  const handleSelectSuggestion = (suggestion: GeocodeSuggestion) => {
    setQuery(suggestion.name);
    setShowSuggestions(false);
    clearSuggestions();
    setSelectedDestination(suggestion);
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setQuery(value);
    setSelectedDestination(null);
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

  const handleQuickDestination = (destination: {
    name: string;
    address?: string;
    coordinates: { lat: number; lng: number };
  }) => {
    // Create a GeocodeSuggestion-like object
    const suggestion: GeocodeSuggestion = {
      id: `suggested-${destination.name}`,
      name: destination.name,
      fullAddress: destination.address || destination.name,
      type: 'place',
      coordinates: destination.coordinates,
    };
    setSelectedDestination(suggestion);
    setQuery(destination.name);
    setShowSuggestions(false);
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

      const navigationRoute: NavigationRoute = {
        distance: data.distance,
        duration: data.duration,
        geometry: data.geometry,
        maxspeedAnnotations: data.maxspeedAnnotations || [],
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

      // Store calculated route for freight button
      setCalculatedRoute({
        distance: Math.round(data.distance / 1000),
        destination: selectedDestination.name,
      });

      // Save to history before starting navigation
      await saveToHistory({
        name: selectedDestination.name,
        address: selectedDestination.fullAddress,
        coordinates: selectedDestination.coordinates,
      });

      onStartNavigation(navigationRoute);
    } catch (err) {
      console.error('Failed to calculate route:', err);
      toast.error('Erro ao conectar com o servidor');
    } finally {
      setIsCalculating(false);
    }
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
    <div className="flex-1 flex flex-col px-6 py-8">
      {/* Hero Section */}
      <div className="flex-1 flex flex-col items-center justify-center max-w-md mx-auto w-full">
        {/* Icon */}
        <motion.div
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ delay: 0.1 }}
          className="mb-6"
        >
          <div className="h-24 w-24 rounded-full bg-primary/10 flex items-center justify-center">
            <Truck className="h-12 w-12 text-primary" />
          </div>
        </motion.div>

        {/* Title */}
        <motion.h1
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.2 }}
          className="text-2xl font-bold text-foreground mb-2 text-center"
        >
          Para onde você vai?
        </motion.h1>

        {/* Location Status */}
        <motion.div
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.25 }}
          className="mb-8"
        >
          {isLoadingLocation ? (
            <div className="flex items-center gap-2 text-muted-foreground text-sm">
              <Loader2 className="h-4 w-4 animate-spin" />
              <span>Obtendo sua localização...</span>
            </div>
          ) : locationError ? (
            <div className="flex items-center gap-2 text-destructive text-sm">
              <MapPin className="h-4 w-4" />
              <span>{locationError}</span>
            </div>
          ) : userLocation ? (
            <div className="flex items-center gap-2 text-success text-sm">
              <MapPin className="h-4 w-4" />
              <span>Localização detectada</span>
            </div>
          ) : null}
        </motion.div>

        {/* Search Input */}
        <motion.div
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.3 }}
          className="relative w-full mb-6"
        >
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground z-10" />
          {isLoading && (
            <Loader2 className="absolute right-4 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground animate-spin z-10" />
          )}
          <Input
            ref={inputRef}
            type="text"
            placeholder="Buscar destino..."
            value={query}
            onChange={handleInputChange}
            onFocus={handleInputFocus}
            className="pl-12 pr-10 h-14 text-base bg-secondary border-0 rounded-xl"
          />

          {/* Suggestions Dropdown */}
          <AnimatePresence>
            {showSuggestions && (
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
        </motion.div>

        {/* Selected Destination Indicator */}
        <AnimatePresence>
          {selectedDestination && (
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="w-full mb-6 p-4 bg-primary/10 rounded-xl border border-primary/20"
            >
              <div className="flex items-center gap-3">
                <div className="h-10 w-10 rounded-full bg-primary/20 flex items-center justify-center">
                  <Navigation className="h-5 w-5 text-primary" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-medium text-foreground truncate">{selectedDestination.name}</p>
                  <p className="text-xs text-muted-foreground truncate">{selectedDestination.fullAddress}</p>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Suggested Destinations */}
        {!selectedDestination && (
          <motion.div
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.4 }}
            className="w-full"
          >
            <h3 className="text-sm font-medium text-muted-foreground mb-3">
              {suggestedDestinations.some(d => d.isFromHistory) 
                ? 'Destinos Recentes' 
                : 'Destinos Sugeridos'}
            </h3>
            {isLoadingSuggestions ? (
              <div className="flex items-center justify-center py-4">
                <Loader2 className="h-5 w-5 animate-spin text-muted-foreground" />
              </div>
            ) : (
              <div className="space-y-2">
                {suggestedDestinations.map((destination) => (
                  <button
                    key={destination.id}
                    onClick={() => handleQuickDestination(destination)}
                    className="w-full flex items-center gap-3 p-3 rounded-xl bg-secondary hover:bg-accent transition-colors text-left"
                  >
                    <div className="h-10 w-10 rounded-full bg-muted flex items-center justify-center">
                      {destination.isFromHistory ? (
                        <History className="h-5 w-5 text-muted-foreground" />
                      ) : (
                        <Building2 className="h-5 w-5 text-muted-foreground" />
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <span className="text-sm font-medium text-foreground block truncate">
                        {destination.name}
                      </span>
                      {destination.address && (
                        <span className="text-xs text-muted-foreground truncate block">
                          {destination.address}
                        </span>
                      )}
                    </div>
                  </button>
                ))}
              </div>
            )}
          </motion.div>
        )}
      </div>

      {/* Action Buttons */}
      <motion.div
        initial={{ y: 20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ delay: 0.5 }}
        className="mt-auto pt-6 space-y-3"
      >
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

        {calculatedRoute && (
          <Button
            variant="outline"
            className="w-full h-12"
            onClick={() => navigate(`/freight?distance=${calculatedRoute.distance}&destination=${encodeURIComponent(calculatedRoute.destination)}`)}
          >
            <Calculator className="h-5 w-5" />
            Calcular Frete • {calculatedRoute.distance} km
          </Button>
        )}
      </motion.div>
    </div>
  );
};

export default DestinationSearch;
