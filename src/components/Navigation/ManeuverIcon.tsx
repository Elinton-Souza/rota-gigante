import React from 'react';
import { 
  ArrowUp, 
  ArrowUpRight, 
  ArrowRight, 
  ArrowDownRight,
  ArrowUpLeft,
  ArrowLeft,
  ArrowDownLeft,
  RotateCcw,
  RotateCw,
  CircleDot,
  MapPin,
  MoveUp,
  Merge,
  Split,
  Navigation2
} from 'lucide-react';
import { cn } from '@/lib/utils';

interface ManeuverIconProps {
  type: string;
  modifier?: string;
  className?: string;
  size?: number;
}

const ManeuverIcon: React.FC<ManeuverIconProps> = ({ 
  type, 
  modifier, 
  className,
  size = 24 
}) => {
  const getIcon = () => {
    // Handle arrival
    if (type === 'arrive') {
      return <MapPin size={size} />;
    }

    // Handle departure
    if (type === 'depart') {
      return <Navigation2 size={size} />;
    }

    // Handle merge
    if (type === 'merge') {
      return <Merge size={size} />;
    }

    // Handle fork
    if (type === 'fork') {
      return <Split size={size} />;
    }

    // Handle roundabout
    if (type === 'roundabout' || type === 'rotary') {
      return modifier?.includes('left') 
        ? <RotateCcw size={size} /> 
        : <RotateCw size={size} />;
    }

    // Handle U-turn
    if (type === 'turn' && modifier === 'uturn') {
      return <RotateCcw size={size} />;
    }

    // Handle end of road
    if (type === 'end of road') {
      return <CircleDot size={size} />;
    }

    // Handle continue/straight
    if (type === 'continue' || type === 'new name' || modifier === 'straight') {
      return <ArrowUp size={size} />;
    }

    // Handle turns based on modifier
    switch (modifier) {
      case 'left':
        return <ArrowLeft size={size} />;
      case 'slight left':
        return <ArrowUpLeft size={size} />;
      case 'sharp left':
        return <ArrowDownLeft size={size} />;
      case 'right':
        return <ArrowRight size={size} />;
      case 'slight right':
        return <ArrowUpRight size={size} />;
      case 'sharp right':
        return <ArrowDownRight size={size} />;
      default:
        return <MoveUp size={size} />;
    }
  };

  return (
    <div className={cn('flex items-center justify-center', className)}>
      {getIcon()}
    </div>
  );
};

export default ManeuverIcon;
