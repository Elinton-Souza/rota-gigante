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
  AlertOctagon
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

const alertConfig: Record<ExtendedAlertType, AlertConfig> = {
  fiscalizacao: {
    icon: ShieldAlert as LucideIcon,
    color: 'text-yellow-500',
    bgColor: 'bg-yellow-500/20',
    label: 'Fiscalização',
  },
  acidente: {
    icon: CarFront as LucideIcon,
    color: 'text-red-500',
    bgColor: 'bg-red-500/20',
    label: 'Acidente',
  },
  estacionamento_lotado: {
    icon: ParkingCircle as LucideIcon,
    color: 'text-blue-500',
    bgColor: 'bg-blue-500/20',
    label: 'Estacionamento Lotado',
  },
  ponte_baixa: {
    icon: AlertTriangle as LucideIcon,
    color: 'text-orange-500',
    bgColor: 'bg-orange-500/20',
    label: 'Ponte Baixa',
  },
  obra: {
    icon: Construction as LucideIcon,
    color: 'text-amber-500',
    bgColor: 'bg-amber-500/20',
    label: 'Obra',
  },
  interditada: {
    icon: XCircle as LucideIcon,
    color: 'text-red-600',
    bgColor: 'bg-red-600/20',
    label: 'Via Interditada',
  },
  buraco: {
    icon: CircleDot as LucideIcon,
    color: 'text-orange-600',
    bgColor: 'bg-orange-600/20',
    label: 'Buraco',
  },
  objeto_via: {
    icon: Package as LucideIcon,
    color: 'text-amber-600',
    bgColor: 'bg-amber-600/20',
    label: 'Objeto na Via',
  },
  radar_fixo: {
    icon: Radar as LucideIcon,
    color: 'text-purple-500',
    bgColor: 'bg-purple-500/20',
    label: 'Radar Fixo',
  },
  transito_lento: {
    icon: Car as LucideIcon,
    color: 'text-red-400',
    bgColor: 'bg-red-400/20',
    label: 'Trânsito Lento',
  },
  perigo: {
    icon: AlertOctagon as LucideIcon,
    color: 'text-red-700',
    bgColor: 'bg-red-700/20',
    label: 'Perigo',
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
