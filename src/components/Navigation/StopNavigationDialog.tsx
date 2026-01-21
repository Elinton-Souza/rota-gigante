import React from 'react';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { Navigation, Clock, MapPin } from 'lucide-react';

interface StopNavigationDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onConfirm: () => void;
  distanceRemaining: number;
  durationRemaining: number;
  destinationName?: string;
}

const StopNavigationDialog: React.FC<StopNavigationDialogProps> = ({
  open,
  onOpenChange,
  onConfirm,
  distanceRemaining,
  durationRemaining,
  destinationName,
}) => {
  const formatDistance = (meters: number): string => {
    if (meters >= 1000) {
      return `${(meters / 1000).toFixed(1)} km`;
    }
    return `${Math.round(meters)} m`;
  };

  const formatDuration = (seconds: number): string => {
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    if (hours > 0) {
      return `${hours}h ${minutes}min`;
    }
    return `${minutes} min`;
  };

  return (
    <AlertDialog open={open} onOpenChange={onOpenChange}>
      <AlertDialogContent className="max-w-sm mx-4">
        <AlertDialogHeader>
          <AlertDialogTitle className="flex items-center gap-2">
            <Navigation className="h-5 w-5 text-destructive" />
            Parar navegação?
          </AlertDialogTitle>
          <AlertDialogDescription asChild>
            <div className="space-y-4">
              <p>Você ainda não chegou ao seu destino. Deseja realmente parar a navegação?</p>
              
              <div className="bg-muted rounded-xl p-4 space-y-3">
                {destinationName && (
                  <div className="flex items-center gap-3">
                    <MapPin className="h-4 w-4 text-muted-foreground flex-shrink-0" />
                    <span className="text-sm text-foreground truncate">{destinationName}</span>
                  </div>
                )}
                <div className="flex items-center justify-between text-sm">
                  <div className="flex items-center gap-2 text-muted-foreground">
                    <Navigation className="h-4 w-4" />
                    <span>Faltam</span>
                  </div>
                  <span className="font-medium text-foreground">{formatDistance(distanceRemaining)}</span>
                </div>
                <div className="flex items-center justify-between text-sm">
                  <div className="flex items-center gap-2 text-muted-foreground">
                    <Clock className="h-4 w-4" />
                    <span>Tempo</span>
                  </div>
                  <span className="font-medium text-foreground">{formatDuration(durationRemaining)}</span>
                </div>
              </div>
            </div>
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter className="flex-col sm:flex-row gap-2">
          <AlertDialogCancel className="h-12 touch-target">Continuar</AlertDialogCancel>
          <AlertDialogAction 
            onClick={onConfirm}
            className="h-12 touch-target bg-destructive text-destructive-foreground hover:bg-destructive/90"
          >
            Parar navegação
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
};

export default StopNavigationDialog;
