import { useState, useEffect, useCallback } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';

export interface SuggestedDestination {
  id: string;
  name: string;
  address?: string;
  coordinates: { lat: number; lng: number };
  isFromHistory: boolean;
}

// Major Brazilian cities with coordinates and population rank
const MAJOR_CITIES = [
  { name: 'São Paulo', lat: -23.5505, lng: -46.6333, pop: 1 },
  { name: 'Rio de Janeiro', lat: -22.9068, lng: -43.1729, pop: 2 },
  { name: 'Brasília', lat: -15.7942, lng: -47.8822, pop: 3 },
  { name: 'Salvador', lat: -12.9714, lng: -38.5014, pop: 4 },
  { name: 'Fortaleza', lat: -3.7172, lng: -38.5433, pop: 5 },
  { name: 'Belo Horizonte', lat: -19.9167, lng: -43.9345, pop: 6 },
  { name: 'Manaus', lat: -3.1190, lng: -60.0217, pop: 7 },
  { name: 'Curitiba', lat: -25.4290, lng: -49.2671, pop: 8 },
  { name: 'Recife', lat: -8.0476, lng: -34.8770, pop: 9 },
  { name: 'Porto Alegre', lat: -30.0346, lng: -51.2177, pop: 10 },
  { name: 'Belém', lat: -1.4558, lng: -48.4902, pop: 11 },
  { name: 'Goiânia', lat: -16.6869, lng: -49.2648, pop: 12 },
  { name: 'Guarulhos', lat: -23.4543, lng: -46.5337, pop: 13 },
  { name: 'Campinas', lat: -22.9099, lng: -47.0626, pop: 14 },
  { name: 'São Luís', lat: -2.5307, lng: -44.3068, pop: 15 },
  { name: 'São Gonçalo', lat: -22.8268, lng: -43.0634, pop: 16 },
  { name: 'Maceió', lat: -9.6658, lng: -35.7350, pop: 17 },
  { name: 'Duque de Caxias', lat: -22.7856, lng: -43.3116, pop: 18 },
  { name: 'Campo Grande', lat: -20.4697, lng: -54.6201, pop: 19 },
  { name: 'Natal', lat: -5.7945, lng: -35.2110, pop: 20 },
  { name: 'Teresina', lat: -5.0892, lng: -42.8019, pop: 21 },
  { name: 'João Pessoa', lat: -7.1195, lng: -34.8450, pop: 22 },
  { name: 'São Bernardo do Campo', lat: -23.6914, lng: -46.5646, pop: 23 },
  { name: 'Santos', lat: -23.9608, lng: -46.3336, pop: 24 },
  { name: 'Uberlândia', lat: -18.9186, lng: -48.2772, pop: 25 },
  { name: 'Ribeirão Preto', lat: -21.1775, lng: -47.8103, pop: 26 },
  { name: 'Porto de Santos', lat: -23.9536, lng: -46.3333, pop: 27 },
  { name: 'Sorocaba', lat: -23.5015, lng: -47.4526, pop: 28 },
  { name: 'Cuiabá', lat: -15.6014, lng: -56.0979, pop: 29 },
  { name: 'Aracaju', lat: -10.9472, lng: -37.0731, pop: 30 },
];

// Calculate distance between two points using Haversine formula
const calculateDistance = (
  lat1: number,
  lng1: number,
  lat2: number,
  lng2: number
): number => {
  const R = 6371; // Earth's radius in km
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLng = ((lng2 - lng1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLng / 2) *
      Math.sin(dLng / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
};

interface UseSuggestedDestinationsOptions {
  userLocation?: { lat: number; lng: number };
  maxDistance?: number; // in km
  limit?: number;
}

interface UseSuggestedDestinationsResult {
  suggestions: SuggestedDestination[];
  isLoading: boolean;
  error: string | null;
  saveToHistory: (destination: {
    name: string;
    address?: string;
    coordinates: { lat: number; lng: number };
  }) => Promise<void>;
}

export const useSuggestedDestinations = (
  options: UseSuggestedDestinationsOptions = {}
): UseSuggestedDestinationsResult => {
  const { userLocation, maxDistance = 300, limit = 3 } = options;
  const { user } = useAuth();
  
  const [suggestions, setSuggestions] = useState<SuggestedDestination[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Fetch recent history or generate suggestions
  useEffect(() => {
    const fetchSuggestions = async () => {
      if (!user) {
        setIsLoading(false);
        return;
      }

      setIsLoading(true);
      setError(null);

      try {
        // First, try to get user's navigation history
        const { data: historyData, error: historyError } = await supabase
          .from('navigation_history')
          .select('*')
          .eq('user_id', user.id)
          .order('navigated_at', { ascending: false })
          .limit(limit);

        if (historyError) {
          console.error('Error fetching history:', historyError);
          throw historyError;
        }

        // If user has history, use it
        if (historyData && historyData.length >= limit) {
          const historySuggestions: SuggestedDestination[] = historyData.map((item) => ({
            id: item.id,
            name: item.destination_name,
            address: item.destination_address || undefined,
            coordinates: {
              lat: Number(item.latitude),
              lng: Number(item.longitude),
            },
            isFromHistory: true,
          }));
          setSuggestions(historySuggestions);
          setIsLoading(false);
          return;
        }

        // If user has some history but not enough, supplement with nearby cities
        const existingHistory = historyData || [];
        const neededCities = limit - existingHistory.length;

        if (neededCities > 0 && userLocation) {
          // Find cities within maxDistance, sorted by population
          const nearbyCities = MAJOR_CITIES
            .map((city) => ({
              ...city,
              distance: calculateDistance(
                userLocation.lat,
                userLocation.lng,
                city.lat,
                city.lng
              ),
            }))
            .filter((city) => city.distance <= maxDistance && city.distance > 10) // Exclude very close cities
            .sort((a, b) => a.pop - b.pop) // Sort by population (largest first)
            .slice(0, neededCities);

          const citySuggestions: SuggestedDestination[] = nearbyCities.map((city, idx) => ({
            id: `city-${city.name}-${idx}`,
            name: city.name,
            address: `${Math.round(city.distance)} km de distância`,
            coordinates: { lat: city.lat, lng: city.lng },
            isFromHistory: false,
          }));

          const historySuggestions: SuggestedDestination[] = existingHistory.map((item) => ({
            id: item.id,
            name: item.destination_name,
            address: item.destination_address || undefined,
            coordinates: {
              lat: Number(item.latitude),
              lng: Number(item.longitude),
            },
            isFromHistory: true,
          }));

          setSuggestions([...historySuggestions, ...citySuggestions].slice(0, limit));
        } else if (neededCities > 0 && !userLocation) {
          // No location, use default major cities
          const defaultCities = MAJOR_CITIES.slice(0, neededCities);
          
          const historySuggestions: SuggestedDestination[] = existingHistory.map((item) => ({
            id: item.id,
            name: item.destination_name,
            address: item.destination_address || undefined,
            coordinates: {
              lat: Number(item.latitude),
              lng: Number(item.longitude),
            },
            isFromHistory: true,
          }));

          const citySuggestions: SuggestedDestination[] = defaultCities.map((city, idx) => ({
            id: `city-${city.name}-${idx}`,
            name: city.name,
            address: undefined,
            coordinates: { lat: city.lat, lng: city.lng },
            isFromHistory: false,
          }));

          setSuggestions([...historySuggestions, ...citySuggestions].slice(0, limit));
        }
      } catch (err) {
        console.error('Error fetching suggestions:', err);
        setError('Erro ao carregar sugestões');
        
        // Fallback to default cities
        const defaultCities = MAJOR_CITIES.slice(0, limit);
        setSuggestions(
          defaultCities.map((city, idx) => ({
            id: `city-${city.name}-${idx}`,
            name: city.name,
            address: undefined,
            coordinates: { lat: city.lat, lng: city.lng },
            isFromHistory: false,
          }))
        );
      } finally {
        setIsLoading(false);
      }
    };

    fetchSuggestions();
  }, [user, userLocation, maxDistance, limit]);

  // Save destination to history
  const saveToHistory = useCallback(
    async (destination: {
      name: string;
      address?: string;
      coordinates: { lat: number; lng: number };
    }) => {
      if (!user) return;

      try {
        const { error } = await supabase.from('navigation_history').insert({
          user_id: user.id,
          destination_name: destination.name,
          destination_address: destination.address,
          latitude: destination.coordinates.lat,
          longitude: destination.coordinates.lng,
        });

        if (error) {
          console.error('Error saving to history:', error);
        }
      } catch (err) {
        console.error('Failed to save navigation history:', err);
      }
    },
    [user]
  );

  return { suggestions, isLoading, error, saveToHistory };
};
