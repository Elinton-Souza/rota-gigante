import { useCallback, useRef, useState } from 'react';
import { supabase } from '@/integrations/supabase/client';

interface VoiceNavigationOptions {
  enabled: boolean;
  onError?: (error: string) => void;
}

// Queue to manage audio playback
interface AudioQueueItem {
  text: string;
  priority: 'high' | 'normal';
}

export const useVoiceNavigation = ({ enabled, onError }: VoiceNavigationOptions) => {
  const [isSpeaking, setIsSpeaking] = useState(false);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const queueRef = useRef<AudioQueueItem[]>([]);
  const isProcessingRef = useRef(false);
  const lastSpokenRef = useRef<string>('');
  const lastSpokenTimeRef = useRef<number>(0);

  const processQueue = useCallback(async () => {
    if (isProcessingRef.current || queueRef.current.length === 0 || !enabled) {
      return;
    }

    isProcessingRef.current = true;
    const item = queueRef.current.shift();

    if (!item) {
      isProcessingRef.current = false;
      return;
    }

    try {
      setIsSpeaking(true);

      // Get the user's session token for authenticated requests
      const { data: { session } } = await supabase.auth.getSession();
      
      if (!session?.access_token) {
        throw new Error('Autenticação necessária para navegação por voz');
      }

      const response = await fetch(
        `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/elevenlabs-tts`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${session.access_token}`,
          },
          body: JSON.stringify({ text: item.text }),
        }
      );

      if (!response.ok) {
        throw new Error(`TTS request failed: ${response.status}`);
      }

      const audioBlob = await response.blob();
      const audioUrl = URL.createObjectURL(audioBlob);
      
      // Stop any existing audio
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current = null;
      }

      const audio = new Audio(audioUrl);
      audioRef.current = audio;

      audio.onended = () => {
        URL.revokeObjectURL(audioUrl);
        setIsSpeaking(false);
        isProcessingRef.current = false;
        // Process next item in queue
        processQueue();
      };

      audio.onerror = () => {
        URL.revokeObjectURL(audioUrl);
        setIsSpeaking(false);
        isProcessingRef.current = false;
        onError?.('Erro ao reproduzir áudio');
        processQueue();
      };

      await audio.play();
    } catch (error) {
      console.error('Voice navigation error:', error);
      setIsSpeaking(false);
      isProcessingRef.current = false;
      onError?.(error instanceof Error ? error.message : 'Erro de voz');
      processQueue();
    }
  }, [enabled, onError]);

  const speak = useCallback((text: string, priority: 'high' | 'normal' = 'normal') => {
    if (!enabled || !text) return;

    // Avoid repeating the same instruction too quickly (within 10 seconds)
    const now = Date.now();
    if (text === lastSpokenRef.current && now - lastSpokenTimeRef.current < 10000) {
      return;
    }

    lastSpokenRef.current = text;
    lastSpokenTimeRef.current = now;

    // High priority items go to front of queue and stop current audio
    if (priority === 'high') {
      queueRef.current.unshift({ text, priority });
      if (audioRef.current && isSpeaking) {
        audioRef.current.pause();
        audioRef.current = null;
        isProcessingRef.current = false;
      }
    } else {
      queueRef.current.push({ text, priority });
    }

    processQueue();
  }, [enabled, isSpeaking, processQueue]);

  const speakInstruction = useCallback((
    maneuverType: string,
    maneuverModifier: string | undefined,
    distance: number,
    streetName?: string
  ) => {
    const distanceText = formatDistance(distance);
    const instruction = buildInstruction(maneuverType, maneuverModifier, distanceText, streetName);
    
    if (instruction) {
      // Use high priority for immediate maneuvers
      const priority = distance < 100 ? 'high' : 'normal';
      speak(instruction, priority);
    }
  }, [speak]);

  const speakAlert = useCallback((alertType: string, distance: number) => {
    const alertText = getAlertText(alertType, distance);
    if (alertText) {
      speak(alertText, 'high');
    }
  }, [speak]);

  const stop = useCallback(() => {
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current = null;
    }
    queueRef.current = [];
    isProcessingRef.current = false;
    setIsSpeaking(false);
  }, []);

  return {
    speak,
    speakInstruction,
    speakAlert,
    stop,
    isSpeaking,
  };
};

// Helper functions for Portuguese instructions
function formatDistance(meters: number): string {
  if (meters < 100) {
    return 'em breve';
  } else if (meters < 1000) {
    const rounded = Math.round(meters / 50) * 50;
    return `em ${rounded} metros`;
  } else {
    const km = (meters / 1000).toFixed(1).replace('.', ',');
    return `em ${km} quilômetros`;
  }
}

function buildInstruction(
  type: string,
  modifier: string | undefined,
  distanceText: string,
  streetName?: string
): string | null {
  let action = '';

  switch (type) {
    case 'turn':
      if (modifier === 'left') action = 'Vire à esquerda';
      else if (modifier === 'right') action = 'Vire à direita';
      else if (modifier === 'slight left') action = 'Vire levemente à esquerda';
      else if (modifier === 'slight right') action = 'Vire levemente à direita';
      else if (modifier === 'sharp left') action = 'Vire acentuadamente à esquerda';
      else if (modifier === 'sharp right') action = 'Vire acentuadamente à direita';
      else action = 'Vire';
      break;
    case 'continue':
    case 'new name':
      action = 'Continue em frente';
      break;
    case 'merge':
      if (modifier === 'left') action = 'Entre à esquerda';
      else if (modifier === 'right') action = 'Entre à direita';
      else action = 'Entre na pista';
      break;
    case 'on ramp':
    case 'off ramp':
      if (modifier === 'left') action = 'Pegue a saída à esquerda';
      else if (modifier === 'right') action = 'Pegue a saída à direita';
      else action = 'Pegue a saída';
      break;
    case 'fork':
      if (modifier === 'left') action = 'Mantenha-se à esquerda na bifurcação';
      else if (modifier === 'right') action = 'Mantenha-se à direita na bifurcação';
      else action = 'Siga pela bifurcação';
      break;
    case 'roundabout':
    case 'rotary':
      action = 'Entre na rotatória';
      break;
    case 'roundabout turn':
    case 'exit roundabout':
      action = 'Saia da rotatória';
      break;
    case 'arrive':
      if (modifier === 'left') return 'Você chegou ao destino, à sua esquerda';
      else if (modifier === 'right') return 'Você chegou ao destino, à sua direita';
      return 'Você chegou ao seu destino';
    case 'depart':
      action = 'Inicie o trajeto';
      break;
    case 'end of road':
      if (modifier === 'left') action = 'No fim da rua, vire à esquerda';
      else if (modifier === 'right') action = 'No fim da rua, vire à direita';
      else action = 'Fim da rua';
      break;
    default:
      return null;
  }

  let instruction = `${distanceText}, ${action.toLowerCase()}`;
  
  if (streetName && streetName !== '' && !streetName.includes('unnamed')) {
    instruction += ` na ${streetName}`;
  }

  return instruction;
}

function getAlertText(alertType: string, distance: number): string | null {
  const distanceKm = (distance / 1000).toFixed(1).replace('.', ',');
  
  switch (alertType) {
    case 'fiscalizacao':
      return `Atenção! Fiscalização em ${distanceKm} quilômetros`;
    case 'acidente':
      return `Cuidado! Acidente reportado em ${distanceKm} quilômetros`;
    case 'interditada':
      return `Alerta! Via interditada em ${distanceKm} quilômetros`;
    case 'ponte_baixa':
      return `Atenção caminhoneiro! Ponte baixa em ${distanceKm} quilômetros`;
    case 'obra':
      return `Obras na via em ${distanceKm} quilômetros`;
    case 'estacionamento_lotado':
      return `Estacionamento lotado em ${distanceKm} quilômetros`;
    default:
      return null;
  }
}
