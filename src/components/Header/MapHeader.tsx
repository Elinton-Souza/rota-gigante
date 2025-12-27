import React from 'react';
import { Menu, Bell } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useProfile } from '@/hooks/useProfile';

interface MapHeaderProps {
  onMenuClick: () => void;
}

const MapHeader: React.FC<MapHeaderProps> = ({ onMenuClick }) => {
  const { isVehicleConfigured } = useProfile();

  return (
    <div className="absolute top-0 left-0 right-0 z-10 p-4 safe-area-top">
      <div className="flex items-center justify-between">
        {/* Menu Button */}
        <Button
          variant="glass"
          size="icon"
          onClick={onMenuClick}
          className="shadow-lg relative"
        >
          <Menu className="h-5 w-5" />
          {!isVehicleConfigured && (
            <span className="absolute -top-1 -right-1 h-3 w-3 rounded-full bg-warning" />
          )}
        </Button>

        {/* Logo */}
        <div className="glass px-4 py-2 rounded-full shadow-lg">
          <h1 className="text-sm font-bold text-foreground">
            🚛 Rota Gigante
          </h1>
        </div>

        {/* Notifications */}
        <Button
          variant="glass"
          size="icon"
          className="shadow-lg"
        >
          <Bell className="h-5 w-5" />
        </Button>
      </div>
    </div>
  );
};

export default MapHeader;
