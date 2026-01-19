import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import ManeuverIcon from './ManeuverIcon';
import { cn } from '@/lib/utils';

interface NextInstructionProps {
  instruction: string;
  distance: number; // meters to next maneuver
  streetName?: string;
  maneuverType: string;
  maneuverModifier?: string;
  isNextStep?: boolean;
}

const NextInstruction: React.FC<NextInstructionProps> = ({
  instruction,
  distance,
  streetName,
  maneuverType,
  maneuverModifier,
  isNextStep = false,
}) => {
  const formatDistance = (meters: number): string => {
    if (meters >= 1000) {
      return `${(meters / 1000).toFixed(1)} km`;
    }
    return `${Math.round(meters)} m`;
  };

  // Get a simplified instruction
  const getSimplifiedInstruction = (): string => {
    if (maneuverType === 'arrive') return 'Você chegou';
    if (maneuverType === 'depart') return 'Siga em frente';
    
    const modifierMap: Record<string, string> = {
      'left': 'Vire à esquerda',
      'right': 'Vire à direita',
      'slight left': 'Vire levemente à esquerda',
      'slight right': 'Vire levemente à direita',
      'sharp left': 'Vire acentuadamente à esquerda',
      'sharp right': 'Vire acentuadamente à direita',
      'straight': 'Continue em frente',
      'uturn': 'Faça o retorno',
    };

    if (maneuverModifier && modifierMap[maneuverModifier]) {
      return modifierMap[maneuverModifier];
    }

    if (maneuverType === 'continue' || maneuverType === 'new name') {
      return 'Continue';
    }

    if (maneuverType === 'merge') {
      return 'Entre na via';
    }

    if (maneuverType === 'roundabout' || maneuverType === 'rotary') {
      return 'Na rotatória';
    }

    return instruction || 'Siga em frente';
  };

  if (isNextStep) {
    // Compact version for "next" instruction
    return (
      <div className="flex items-center gap-3 px-4 py-2 bg-muted/50 rounded-lg">
        <ManeuverIcon 
          type={maneuverType} 
          modifier={maneuverModifier}
          size={18}
          className="text-muted-foreground"
        />
        <div className="flex-1 min-w-0">
          <p className="text-xs text-muted-foreground truncate">
            Depois: {getSimplifiedInstruction()}
            {streetName && ` na ${streetName}`}
          </p>
        </div>
        <span className="text-xs text-muted-foreground whitespace-nowrap">
          {formatDistance(distance)}
        </span>
      </div>
    );
  }

  return (
    <AnimatePresence mode="wait">
      <motion.div
        key={instruction}
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: 10 }}
        className="bg-primary text-primary-foreground rounded-2xl p-4 shadow-lg"
      >
        <div className="flex items-start gap-4">
          {/* Maneuver Icon */}
          <div className="flex-shrink-0 bg-primary-foreground/20 rounded-xl p-3">
            <ManeuverIcon 
              type={maneuverType} 
              modifier={maneuverModifier}
              size={32}
              className="text-primary-foreground"
            />
          </div>

          {/* Instruction Details */}
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium opacity-80 mb-1">
              Em {formatDistance(distance)}
            </p>
            <p className="text-lg font-bold leading-tight">
              {getSimplifiedInstruction()}
            </p>
            {streetName && (
              <p className="text-sm opacity-80 mt-1 truncate">
                {streetName}
              </p>
            )}
          </div>
        </div>
      </motion.div>
    </AnimatePresence>
  );
};

export default NextInstruction;
