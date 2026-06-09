import { useState, useEffect, useRef, useCallback } from 'react';
import { supabase } from '@/integrations/supabase/client';

export interface GeocodeSuggestion {
  id: string;
  name: string;
  fullAddress: string;
  coordinates: {
    lat: number;
    lng: number;
  };
  type: string;
}

interface UseGeocodeOptions {
  debounceMs?: number;
  proximity?: { lat: number; lng: number } | null;
}

export const useGeocode = (options: UseGeocodeOptions = {}) => {
  // Increase debounce to 500ms for Photon rate limiting
  const { debounceMs = 500, proximity = null } = options;
  
  const [query, setQuery] = useState('');
  const [suggestions, setSuggestions] = useState<GeocodeSuggestion[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const cacheRef = useRef<Map<string, GeocodeSuggestion[]>>(new Map());

  const search = useCallback(async (searchQuery: string) => {
    const trimmed = searchQuery.trim();
    
    if (trimmed.length < 2) {
      setSuggestions([]);
      setIsLoading(false);
      return;
    }

    // Check cache first
    const cacheKey = `${trimmed}-${proximity?.lat || ''}-${proximity?.lng || ''}`;
    if (cacheRef.current.has(cacheKey)) {
      setSuggestions(cacheRef.current.get(cacheKey)!);
      setIsLoading(false);
      return;
    }

    setIsLoading(true);
    setError(null);

    try {
      // Get current session for authentication
      const { data: { session } } = await supabase.auth.getSession();
      
      if (!session?.access_token) {
        setError('Você precisa estar logado para buscar endereços');
        setSuggestions([]);
        setIsLoading(false);
        return;
      }

      // Call the new search-places Edge Function (Photon API)
      const { data, error: fnError } = await supabase.functions.invoke('search-places', {
        body: { query: trimmed, proximity },
      });

      if (fnError) {
        console.error('Search places error:', fnError);
        setError('Erro ao buscar endereços');
        setSuggestions([]);
        return;
      }

      if (data.error) {
        setError(data.error);
        setSuggestions([]);
        return;
      }

      // Photon returns coordinates directly - no need for separate retrieve
      const results: GeocodeSuggestion[] = (data.suggestions || []).map((s: any) => ({
        id: s.id,
        name: s.name,
        fullAddress: s.fullAddress,
        coordinates: s.coordinates,
        type: s.type,
      }));
      
      // Cache the results
      cacheRef.current.set(cacheKey, results);
      
      // Keep cache size manageable
      if (cacheRef.current.size > 50) {
        const firstKey = cacheRef.current.keys().next().value;
        if (firstKey) cacheRef.current.delete(firstKey);
      }

      setSuggestions(results);
    } catch (err) {
      console.error('Search places fetch error:', err);
      setError('Erro ao conectar com servidor');
      setSuggestions([]);
    } finally {
      setIsLoading(false);
    }
  }, [proximity]);

  useEffect(() => {
    // Clear previous timeout
    if (debounceRef.current) {
      clearTimeout(debounceRef.current);
    }

    if (query.trim().length < 2) {
      setSuggestions([]);
      setIsLoading(false);
      return;
    }

    setIsLoading(true);

    // Debounce the search
    debounceRef.current = setTimeout(() => {
      search(query);
    }, debounceMs);

    return () => {
      if (debounceRef.current) {
        clearTimeout(debounceRef.current);
      }
    };
  }, [query, debounceMs, search]);

  const clearSuggestions = useCallback(() => {
    setSuggestions([]);
  }, []);

  return {
    query,
    setQuery,
    suggestions,
    isLoading,
    error,
    clearSuggestions,
  };
};
