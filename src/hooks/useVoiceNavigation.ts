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

  // Announce route start
  const speakRouteStart = useCallback((
    totalDistance: number,
    totalDuration: number,
    destinationName: string
  ) => {
    const distText = totalDistance >= 1000 
      ? `${(totalDistance / 1000).toFixed(0)} quilômetros`
      : `${Math.round(totalDistance)} metros`;
    const durationMin = Math.round(totalDuration / 60);
    const text = `Iniciando navegação para ${destinationName}. Distância total: ${distText}. Tempo estimado: ${durationMin} minutos.`;
    speak(text, 'high');
  }, [speak]);

  // Announce speed warning
  const speakSpeedWarning = useCallback((currentSpeed: number, speedLimit: number) => {
    speak(`Atenção! Você está a ${Math.round(currentSpeed)} quilômetros por hora. O limite é ${speedLimit}.`, 'high');
  }, [speak]);

  // Announce periodic progress
  const speakProgress = useCallback((distanceRemaining: number, eta: Date) => {
    const distText = distanceRemaining >= 1000 
      ? `${(distanceRemaining / 1000).toFixed(1).replace('.', ',')} quilômetros`
      : `${Math.round(distanceRemaining)} metros`;
    const etaText = eta.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
    speak(`Faltam ${distText}. Chegada prevista às ${etaText}.`, 'normal');
  }, [speak]);

  // Announce route recalculation
  const speakRecalculating = useCallback(() => {
    speak('Recalculando rota.', 'high');
  }, [speak]);

  // Announce arrival
  const speakArrival = useCallback((side?: string) => {
    const text = side 
      ? `Você chegou ao seu destino, à sua ${side === 'left' ? 'esquerda' : 'direita'}.`
      : 'Você chegou ao seu destino.';
    speak(text, 'high');
  }, [speak]);

  const speakInstruction = useCallback((
    maneuverType: string,
    maneuverModifier: string | undefined,
    distance: number,
    streetName?: string
  ) => {
    const instruction = buildInstruction(maneuverType, maneuverModifier, distance, streetName);
    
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
    speakRouteStart,
    speakSpeedWarning,
    speakProgress,
    speakRecalculating,
    speakArrival,
    stop,
    isSpeaking,
  };
};

// Get adaptive announcement thresholds based on step distance
export function getAnnouncementThresholds(stepDistance: number): number[] {
  if (stepDistance > 5000) {
    // Long segment: announce at 2km, 500m, 200m, 50m
    return [2000, 500, 200, 50];
  } else if (stepDistance > 1000) {
    // Medium segment: announce at 500m, 200m, 50m
    return [500, 200, 50];
  } else {
    // Short segment: announce at 200m, 50m
    return [200, 50];
  }
}

// Get instruction prefix based on distance
export function getInstructionPrefix(distance: number): string {
  if (distance <= 50) return 'Agora';
  if (distance <= 200) return 'Em breve';
  if (distance <= 500) return `Em ${Math.round(distance / 50) * 50} metros`;
  return `Em ${(distance / 1000).toFixed(1).replace('.', ',')} quilômetros`;
}

// Helper functions for Portuguese instructions
function buildInstruction(
  type: string,
  modifier: string | undefined,
  distance: number,
  streetName?: string
): string | null {
  const prefix = getInstructionPrefix(distance);
  let action = '';

  switch (type) {
    case 'turn':
      if (modifier === 'left') action = 'vire à esquerda';
      else if (modifier === 'right') action = 'vire à direita';
      else if (modifier === 'slight left') action = 'vire levemente à esquerda';
      else if (modifier === 'slight right') action = 'vire levemente à direita';
      else if (modifier === 'sharp left') action = 'vire acentuadamente à esquerda';
      else if (modifier === 'sharp right') action = 'vire acentuadamente à direita';
      else action = 'vire';
      break;
    case 'continue':
    case 'new name':
      action = 'continue em frente';
      break;
    case 'merge':
      if (modifier === 'left') action = 'entre à esquerda';
      else if (modifier === 'right') action = 'entre à direita';
      else action = 'entre na pista';
      break;
    case 'on ramp':
    case 'off ramp':
      if (modifier === 'left') action = 'pegue a saída à esquerda';
      else if (modifier === 'right') action = 'pegue a saída à direita';
      else action = 'pegue a saída';
      break;
    case 'fork':
      if (modifier === 'left') action = 'mantenha-se à esquerda na bifurcação';
      else if (modifier === 'right') action = 'mantenha-se à direita na bifurcação';
      else action = 'siga pela bifurcação';
      break;
    case 'roundabout':
    case 'rotary':
      action = 'entre na rotatória';
      break;
    case 'roundabout turn':
    case 'exit roundabout':
      action = 'saia da rotatória';
      break;
    case 'arrive':
      if (modifier === 'left') return 'Você chegou ao destino, à sua esquerda';
      else if (modifier === 'right') return 'Você chegou ao destino, à sua direita';
      return 'Você chegou ao seu destino';
    case 'depart':
      action = 'inicie o trajeto';
      break;
    case 'end of road':
      if (modifier === 'left') action = 'no fim da rua, vire à esquerda';
      else if (modifier === 'right') action = 'no fim da rua, vire à direita';
      else action = 'fim da rua';
      break;
    default:
      return null;
  }

  let instruction = `${prefix}, ${action}`;
  
  if (streetName && streetName !== '' && !streetName.includes('unnamed')) {
    instruction += ` na ${streetName}`;
  }

  return instruction;
}

function getAlertText(alertType: string, distance: number): string | null {
  const distanceKm = (distance / 1000).toFixed(1).replace('.', ',');
  const distanceM = Math.round(distance);
  const distText = distance >= 1000 ? `${distanceKm} quilômetros` : `${distanceM} metros`;
  
  switch (alertType) {
    case 'fiscalizacao':
      return `Atenção! Fiscalização em ${distText}`;
    case 'acidente':
      return `Cuidado! Acidente reportado em ${distText}`;
    case 'interditada':
      return `Alerta! Via interditada em ${distText}`;
    case 'ponte_baixa':
      return `Atenção caminhoneiro! Ponte baixa em ${distText}`;
    case 'obra':
      return `Obras na via em ${distText}`;
    case 'estacionamento_lotado':
      return `Estacionamento lotado em ${distText}`;
    case 'buraco':
      return `Cuidado! Buraco na pista em ${distText}`;
    case 'objeto_via':
      return `Atenção! Objeto na via em ${distText}`;
    case 'radar_fixo':
      return `Radar fixo em ${distText}`;
    case 'transito_lento':
      return `Trânsito lento em ${distText}`;
    case 'perigo':
      return `Atenção! Perigo reportado em ${distText}`;
    default:
      return null;
  }
}
