import React from 'react';
import { 
  ShieldAlert, 
  CarFront, 
  ParkingCircle, 
  Construction, 
  AlertTriangle,
  XCircle
} from 'lucide-react';
import { cn } from '@/lib/utils';
import type { Database } from '@/integrations/supabase/types';

type AlertType = Database['public']['Enums']['alert_type'];

interface AlertMarkerProps {
  type: AlertType;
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

const alertConfig: Record<AlertType, AlertConfig> = {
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
  const config = alertConfig[type];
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

export const getAlertLabel = (type: AlertType): string => {
  return alertConfig[type]?.label || type;
};

export const getAlertColor = (type: AlertType): string => {
  return alertConfig[type]?.color || 'text-muted-foreground';
};

export default AlertMarker;
