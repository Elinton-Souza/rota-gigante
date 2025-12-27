import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { AlertTriangle, X, RotateCcw, Volume2, VolumeX, ArrowUp, Weight, Ban } from 'lucide-react';
import { Button } from '@/components/ui/button';

export interface RestrictionData {
  type: 'height' | 'weight' | 'width' | 'general';
  limit: number;
  vehicleValue: number;
  distance: number; // in meters
  description: string;
}

interface RestrictionAlertProps {
  restriction: RestrictionData | null;
  onRecalculate: () => void;
  onDismiss: () => void;
}

const RestrictionAlert: React.FC<RestrictionAlertProps> = ({
  restriction,
  onRecalculate,
  onDismiss,
}) => {
  const [voiceEnabled, setVoiceEnabled] = useState(true);
  const [hasSpoken, setHasSpoken] = useState(false);

  // Text-to-speech for alerts
  useEffect(() => {
    if (restriction && voiceEnabled && !hasSpoken && 'speechSynthesis' in window) {
      const message = getVoiceMessage(restriction);
      const utterance = new SpeechSynthesisUtterance(message);
      utterance.lang = 'pt-BR';
      utterance.rate = 0.9;
      utterance.pitch = 1.1;
      
      // Cancel any ongoing speech
      window.speechSynthesis.cancel();
      window.speechSynthesis.speak(utterance);
      setHasSpoken(true);
    }
  }, [restriction, voiceEnabled, hasSpoken]);

  // Reset hasSpoken when restriction changes
  useEffect(() => {
    setHasSpoken(false);
  }, [restriction?.description]);

  if (!restriction) return null;

  const isImminent = restriction.distance < 500; // Less than 500m
  const severity = isImminent ? 'danger' : 'warning';

  function getVoiceMessage(r: RestrictionData): string {
    const distanceText = r.distance < 1000 
      ? `em ${Math.round(r.distance)} metros`
      : `em ${(r.distance / 1000).toFixed(1)} quilômetros`;

    switch (r.type) {
      case 'height':
        return `Atenção! Ponte baixa ${distanceText}. Altura máxima permitida: ${r.limit} metros. Seu veículo tem ${r.vehicleValue} metros de altura.`;
      case 'weight':
        return `Atenção! Limite de peso ${distanceText}. Peso máximo permitido: ${r.limit} toneladas.`;
      case 'width':
        return `Atenção! Via estreita ${distanceText}. Largura máxima: ${r.limit} metros.`;
      default:
        return `Atenção! Restrição de via ${distanceText}. ${r.description}`;
    }
  }

  function getIcon() {
    switch (restriction.type) {
      case 'height':
        return <ArrowUp className="h-6 w-6" />;
      case 'weight':
        return <Weight className="h-6 w-6" />;
      default:
        return <AlertTriangle className="h-6 w-6" />;
    }
  }

  function getTitle() {
    switch (restriction.type) {
      case 'height':
        return 'Ponte Baixa Detectada';
      case 'weight':
        return 'Limite de Peso';
      case 'width':
        return 'Via Estreita';
      default:
        return 'Restrição de Via';
    }
  }

  function getDistanceText() {
    if (restriction.distance < 1000) {
      return `em ${Math.round(restriction.distance)}m`;
    }
    return `em ${(restriction.distance / 1000).toFixed(1)}km`;
  }

  return (
    <AnimatePresence>
      <motion.div
        initial={{ y: -100, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        exit={{ y: -100, opacity: 0 }}
        className="absolute top-0 left-0 right-0 z-40 safe-area-top"
      >
        <div 
          className={`mx-4 mt-4 rounded-2xl shadow-xl overflow-hidden ${
            severity === 'danger' 
              ? 'bg-destructive animate-pulse-warning' 
              : 'bg-warning'
          }`}
        >
          {/* Progress bar showing distance */}
          <div className="h-1 bg-black/20">
            <motion.div
              initial={{ width: '100%' }}
              animate={{ width: `${Math.min((restriction.distance / 1000) * 100, 100)}%` }}
              className={`h-full ${severity === 'danger' ? 'bg-white' : 'bg-white/80'}`}
            />
          </div>

          <div className="p-4">
            <div className="flex items-start gap-3">
              {/* Icon */}
              <div className={`h-12 w-12 rounded-xl flex items-center justify-center flex-shrink-0 ${
                severity === 'danger' ? 'bg-white/20' : 'bg-black/10'
              }`}>
                {getIcon()}
              </div>

              {/* Content */}
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between mb-1">
                  <h3 className={`font-bold text-lg ${
                    severity === 'danger' ? 'text-destructive-foreground' : 'text-warning-foreground'
                  }`}>
                    {getTitle()}
                  </h3>
                  <span className={`text-sm font-medium px-2 py-0.5 rounded-full ${
                    severity === 'danger' ? 'bg-white/20 text-white' : 'bg-black/10 text-warning-foreground'
                  }`}>
                    {getDistanceText()}
                  </span>
                </div>

                <p className={`text-sm mb-3 ${
                  severity === 'danger' ? 'text-destructive-foreground/90' : 'text-warning-foreground/90'
                }`}>
                  {restriction.description}
                </p>

                {/* Comparison */}
                {restriction.type !== 'general' && (
                  <div className={`flex gap-4 text-sm mb-3 ${
                    severity === 'danger' ? 'text-destructive-foreground/80' : 'text-warning-foreground/80'
                  }`}>
                    <div>
                      <span className="font-medium">Limite:</span>{' '}
                      <span className="font-mono font-bold">
                        {restriction.limit}{restriction.type === 'weight' ? 't' : 'm'}
                      </span>
                    </div>
                    <div>
                      <span className="font-medium">Seu veículo:</span>{' '}
                      <span className="font-mono font-bold">
                        {restriction.vehicleValue}{restriction.type === 'weight' ? 't' : 'm'}
                      </span>
                    </div>
                  </div>
                )}

                {/* Actions */}
                <div className="flex gap-2">
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={onRecalculate}
                    className={`flex-1 font-semibold ${
                      severity === 'danger' 
                        ? 'bg-white text-destructive hover:bg-white/90' 
                        : 'bg-black/10 text-warning-foreground hover:bg-black/20'
                    }`}
                  >
                    <RotateCcw className="h-4 w-4 mr-2" />
                    RECALCULAR ROTA
                  </Button>

                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => setVoiceEnabled(!voiceEnabled)}
                    className={severity === 'danger' 
                      ? 'text-white hover:bg-white/10' 
                      : 'text-warning-foreground hover:bg-black/10'
                    }
                  >
                    {voiceEnabled ? <Volume2 className="h-5 w-5" /> : <VolumeX className="h-5 w-5" />}
                  </Button>

                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={onDismiss}
                    className={severity === 'danger' 
                      ? 'text-white hover:bg-white/10' 
                      : 'text-warning-foreground hover:bg-black/10'
                    }
                  >
                    <X className="h-5 w-5" />
                  </Button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </motion.div>
    </AnimatePresence>
  );
};

export default RestrictionAlert;
