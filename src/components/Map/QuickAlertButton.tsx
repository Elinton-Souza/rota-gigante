import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { AlertTriangle, X, Construction, Shield, ParkingCircle, AlertCircle, Car, Hammer } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import { toast } from 'sonner';
import { getUserFriendlyError } from '@/lib/errorUtils';
import type { Database } from '@/integrations/supabase/types';

type AlertType = Database['public']['Enums']['alert_type'];

interface AlertOption {
  type: AlertType;
  label: string;
  icon: React.ReactNode;
  color: string;
}

const alertOptions: AlertOption[] = [
  { type: 'interditada', label: 'Via Interditada', icon: <Construction className="h-6 w-6" />, color: 'bg-destructive' },
  { type: 'fiscalizacao', label: 'Fiscalização', icon: <Shield className="h-6 w-6" />, color: 'bg-warning' },
  { type: 'estacionamento_lotado', label: 'Estacionamento Lotado', icon: <ParkingCircle className="h-6 w-6" />, color: 'bg-info' },
  { type: 'ponte_baixa', label: 'Ponte Baixa', icon: <AlertCircle className="h-6 w-6" />, color: 'bg-destructive' },
  { type: 'acidente', label: 'Acidente', icon: <Car className="h-6 w-6" />, color: 'bg-warning' },
  { type: 'obra', label: 'Obra na Via', icon: <Hammer className="h-6 w-6" />, color: 'bg-info' },
];

interface QuickAlertButtonProps {
  userLocation?: { lat: number; lng: number };
}

const QuickAlertButton: React.FC<QuickAlertButtonProps> = ({ userLocation }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { user } = useAuth();

  const handleAlert = async (alertType: AlertType) => {
    if (!user) {
      toast.error('Você precisa estar logado para reportar alertas.');
      return;
    }

    if (!userLocation) {
      toast.error('Localização não disponível. Ative o GPS.');
      return;
    }

    setIsSubmitting(true);

    try {
      const { error } = await supabase.from('alerts').insert({
        user_id: user.id,
        alert_type: alertType,
        latitude: userLocation.lat,
        longitude: userLocation.lng,
      });

      if (error) throw error;

      toast.success('Alerta enviado! Obrigado por contribuir.');
      setIsOpen(false);
    } catch (error: unknown) {
      toast.error(getUserFriendlyError(error));
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <>
      {/* FAB Button */}
      <motion.div
        className="fixed right-4 bottom-48 z-20"
        initial={{ scale: 0 }}
        animate={{ scale: 1 }}
        transition={{ delay: 0.3, type: 'spring' }}
      >
        <Button
          variant="fab"
          size="iconXl"
          onClick={() => setIsOpen(true)}
          className={isOpen ? 'opacity-0' : 'opacity-100'}
        >
          <AlertTriangle className="h-7 w-7" />
        </Button>
      </motion.div>

      {/* Alert Options Modal */}
      <AnimatePresence>
        {isOpen && (
          <>
            {/* Backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-background/80 backdrop-blur-sm z-30"
              onClick={() => setIsOpen(false)}
            />

            {/* Content */}
            <motion.div
              initial={{ opacity: 0, y: 100 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 100 }}
              className="fixed bottom-0 left-0 right-0 z-40 p-4 safe-area-bottom"
            >
              <div className="bg-card rounded-2xl shadow-xl p-4">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-lg font-bold text-foreground">Reportar Alerta</h3>
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => setIsOpen(false)}
                  >
                    <X className="h-5 w-5" />
                  </Button>
                </div>

                <div className="grid grid-cols-3 gap-3">
                  {alertOptions.map((option) => (
                    <button
                      key={option.type}
                      onClick={() => handleAlert(option.type)}
                      disabled={isSubmitting}
                      className={`flex flex-col items-center gap-2 p-4 rounded-xl ${option.color} text-white transition-all hover:scale-105 active:scale-95 disabled:opacity-50`}
                    >
                      {option.icon}
                      <span className="text-xs font-medium text-center leading-tight">
                        {option.label}
                      </span>
                    </button>
                  ))}
                </div>

                <p className="text-xs text-muted-foreground text-center mt-4">
                  Sua localização será usada para posicionar o alerta
                </p>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </>
  );
};

export default QuickAlertButton;
