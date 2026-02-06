import React from 'react';
import { 
  ShieldAlert, 
  CarFront, 
  ParkingCircle, 
  Construction, 
  AlertTriangle,
  XCircle,
  CircleDot,
  Package,
  Radar,
  Car,
  AlertOctagon,
  Scale,
  Ban,
  Coffee
} from 'lucide-react';
import { cn } from '@/lib/utils';
import type { ExtendedAlertType } from '@/types/alerts';

interface AlertMarkerProps {
  type: ExtendedAlertType;
  size?: 'sm' | 'md' | 'lg';
  showBackground?: boolean;
  className?: string;
}

type LucideIcon = React.ForwardRefExoticComponent<React.SVGProps<SVGSVGElement> & { size?: number | string }>;

interface AlertConfig {
  icon: LucideIcon;
  color: string;
  bgColor: string;
  label: string;
}

// Using trucker slang for labels
const alertConfig: Record<ExtendedAlertType, AlertConfig> = {
  fiscalizacao: {
    icon: ShieldAlert as LucideIcon,
    color: 'text-yellow-500',
    bgColor: 'bg-yellow-500/20',
    label: 'Pista', // Gíria para fiscalização
  },
  acidente: {
    icon: CarFront as LucideIcon,
    color: 'text-red-500',
    bgColor: 'bg-red-500/20',
    label: 'Sinistro', // Gíria para acidente
  },
  estacionamento_lotado: {
    icon: ParkingCircle as LucideIcon,
    color: 'text-blue-500',
    bgColor: 'bg-blue-500/20',
    label: 'Pátio Cheio',
  },
  ponte_baixa: {
    icon: AlertTriangle as LucideIcon,
    color: 'text-orange-500',
    bgColor: 'bg-orange-500/20',
    label: 'Viaduto Baixo',
  },
  obra: {
    icon: Construction as LucideIcon,
    color: 'text-amber-500',
    bgColor: 'bg-amber-500/20',
    label: 'Tapa Buraco', // Gíria para obra
  },
  interditada: {
    icon: XCircle as LucideIcon,
    color: 'text-red-600',
    bgColor: 'bg-red-600/20',
    label: 'Pista Fechada',
  },
  buraco: {
    icon: CircleDot as LucideIcon,
    color: 'text-orange-600',
    bgColor: 'bg-orange-600/20',
    label: 'Cratera',
  },
  objeto_via: {
    icon: Package as LucideIcon,
    color: 'text-amber-600',
    bgColor: 'bg-amber-600/20',
    label: 'Carga Solta',
  },
  radar_fixo: {
    icon: Radar as LucideIcon,
    color: 'text-purple-500',
    bgColor: 'bg-purple-500/20',
    label: 'Pardal', // Gíria para radar
  },
  transito_lento: {
    icon: Car as LucideIcon,
    color: 'text-red-400',
    bgColor: 'bg-red-400/20',
    label: 'Retenção', // Gíria para trânsito lento
  },
  perigo: {
    icon: AlertOctagon as LucideIcon,
    color: 'text-red-700',
    bgColor: 'bg-red-700/20',
    label: 'Perigo',
  },
  // New trucker-specific types
  balanca: {
    icon: Scale as LucideIcon,
    color: 'text-yellow-600',
    bgColor: 'bg-yellow-600/20',
    label: 'Balança',
  },
  restricao_circulacao: {
    icon: Ban as LucideIcon,
    color: 'text-red-600',
    bgColor: 'bg-red-600/20',
    label: 'Proibido Caminhão',
  },
  posto_apoio: {
    icon: Coffee as LucideIcon,
    color: 'text-green-500',
    bgColor: 'bg-green-500/20',
    label: 'Ponto de Apoio',
  },
};

const sizeMap = {
  sm: 16,
  md: 20,
  lg: 28,
};

const AlertMarker: React.FC<AlertMarkerProps> = ({ 
  type, 
  size = 'md',
  showBackground = true,
  className 
}) => {
  const config = alertConfig[type] || alertConfig.perigo;
  const Icon = config.icon;
  const iconSize = sizeMap[size];

  if (showBackground) {
    return (
      <div 
        className={cn(
          'flex items-center justify-center rounded-full',
          config.bgColor,
          size === 'sm' && 'w-7 h-7',
          size === 'md' && 'w-9 h-9',
          size === 'lg' && 'w-12 h-12',
          className
        )}
      >
        <Icon size={iconSize} className={config.color} />
      </div>
    );
  }

  return <Icon size={iconSize} className={cn(config.color, className)} />;
};

export const getAlertLabel = (type: ExtendedAlertType): string => {
  return alertConfig[type]?.label || type;
};

export const getAlertColor = (type: ExtendedAlertType): string => {
  return alertConfig[type]?.color || 'text-muted-foreground';
};

export const getAlertConfig = (type: ExtendedAlertType): AlertConfig => {
  return alertConfig[type] || alertConfig.perigo;
};

export default AlertMarker;
