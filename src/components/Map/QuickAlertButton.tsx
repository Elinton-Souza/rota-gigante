import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  AlertTriangle, 
  X, 
  Construction, 
  Shield, 
  ParkingCircle, 
  AlertCircle, 
  Car, 
  Hammer,
  CircleDot,
  Package,
  Radar,
  AlertOctagon,
  Scale,
  Ban,
  Coffee
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import { toast } from 'sonner';
import { getUserFriendlyError } from '@/lib/errorUtils';
import type { ExtendedAlertType } from '@/types/alerts';

interface AlertOption {
  type: ExtendedAlertType;
  label: string; // Using trucker slang
  formalLabel: string; // Formal label for accessibility
  icon: React.ReactNode;
  color: string;
  category: 'perigo' | 'transito' | 'fiscalizacao' | 'apoio';
}

// Alert options with trucker slang (gíria de caminhoneiro)
const alertOptions: AlertOption[] = [
  // Perigos
  { type: 'interditada', label: 'Pista Fechada', formalLabel: 'Via Interditada', icon: <Construction className="h-6 w-6" />, color: 'bg-destructive', category: 'perigo' },
  { type: 'acidente', label: 'Sinistro', formalLabel: 'Acidente', icon: <Car className="h-6 w-6" />, color: 'bg-destructive', category: 'perigo' },
  { type: 'buraco', label: 'Cratera', formalLabel: 'Buraco na Pista', icon: <CircleDot className="h-6 w-6" />, color: 'bg-warning', category: 'perigo' },
  { type: 'objeto_via', label: 'Carga Solta', formalLabel: 'Objeto na Via', icon: <Package className="h-6 w-6" />, color: 'bg-warning', category: 'perigo' },
  { type: 'perigo', label: 'Perigo', formalLabel: 'Perigo Geral', icon: <AlertOctagon className="h-6 w-6" />, color: 'bg-destructive', category: 'perigo' },
  { type: 'ponte_baixa', label: 'Viaduto Baixo', formalLabel: 'Altura Limitada', icon: <AlertCircle className="h-6 w-6" />, color: 'bg-warning', category: 'perigo' },
  // Trânsito
  { type: 'transito_lento', label: 'Retenção', formalLabel: 'Trânsito Lento', icon: <Car className="h-6 w-6" />, color: 'bg-destructive/80', category: 'transito' },
  { type: 'obra', label: 'Tapa Buraco', formalLabel: 'Obra na Via', icon: <Hammer className="h-6 w-6" />, color: 'bg-warning', category: 'transito' },
  { type: 'estacionamento_lotado', label: 'Pátio Cheio', formalLabel: 'Estacionamento Lotado', icon: <ParkingCircle className="h-6 w-6" />, color: 'bg-info', category: 'transito' },
  { type: 'restricao_circulacao', label: 'Proibido Caminhão', formalLabel: 'Restrição de Circulação', icon: <Ban className="h-6 w-6" />, color: 'bg-destructive', category: 'transito' },
  // Fiscalização
  { type: 'fiscalizacao', label: 'Pista', formalLabel: 'Fiscalização', icon: <Shield className="h-6 w-6" />, color: 'bg-warning', category: 'fiscalizacao' },
  { type: 'radar_fixo', label: 'Pardal', formalLabel: 'Radar Fixo', icon: <Radar className="h-6 w-6" />, color: 'bg-primary', category: 'fiscalizacao' },
  { type: 'balanca', label: 'Balança', formalLabel: 'Posto de Pesagem', icon: <Scale className="h-6 w-6" />, color: 'bg-warning', category: 'fiscalizacao' },
  // Apoio
  { type: 'posto_apoio', label: 'Ponto de Apoio', formalLabel: 'Área de Descanso', icon: <Coffee className="h-6 w-6" />, color: 'bg-success', category: 'apoio' },
];

interface QuickAlertButtonProps {
  userLocation?: { lat: number; lng: number };
}

const QuickAlertButton: React.FC<QuickAlertButtonProps> = ({ userLocation }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { user } = useAuth();

  const handleAlert = async (alertType: ExtendedAlertType) => {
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
      // Use any type to bypass generated types
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const { error } = await (supabase as any).from('alerts').insert({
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

  const perigoAlerts = alertOptions.filter(a => a.category === 'perigo');
  const transitoAlerts = alertOptions.filter(a => a.category === 'transito');
  const fiscalizacaoAlerts = alertOptions.filter(a => a.category === 'fiscalizacao');
  const apoioAlerts = alertOptions.filter(a => a.category === 'apoio');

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
              className="fixed bottom-0 left-0 right-0 z-40 p-4 safe-area-bottom max-h-[80vh] overflow-y-auto"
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

                {/* Perigos Section */}
                <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2">Perigos</p>
                <div className="grid grid-cols-3 gap-2 mb-4">
                  {perigoAlerts.map((option) => (
                    <button
                      key={option.type}
                      onClick={() => handleAlert(option.type)}
                      disabled={isSubmitting}
                      className={`flex flex-col items-center gap-1.5 p-3 rounded-xl ${option.color} text-white transition-all hover:scale-105 active:scale-95 disabled:opacity-50`}
                    >
                      {option.icon}
                      <span className="text-xs font-medium text-center leading-tight">
                        {option.label}
                      </span>
                    </button>
                  ))}
                </div>

                {/* Trânsito Section */}
                <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2">Trânsito</p>
                <div className="grid grid-cols-3 gap-2 mb-4">
                  {transitoAlerts.map((option) => (
                    <button
                      key={option.type}
                      onClick={() => handleAlert(option.type)}
                      disabled={isSubmitting}
                      className={`flex flex-col items-center gap-1.5 p-3 rounded-xl ${option.color} text-white transition-all hover:scale-105 active:scale-95 disabled:opacity-50`}
                    >
                      {option.icon}
                      <span className="text-xs font-medium text-center leading-tight">
                        {option.label}
                      </span>
                    </button>
                  ))}
                </div>

                {/* Fiscalização Section */}
                <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2">Fiscalização</p>
                <div className="grid grid-cols-3 gap-2 mb-4">
                  {fiscalizacaoAlerts.map((option) => (
                    <button
                      key={option.type}
                      onClick={() => handleAlert(option.type)}
                      disabled={isSubmitting}
                      className={`flex flex-col items-center gap-1.5 p-3 rounded-xl ${option.color} text-white transition-all hover:scale-105 active:scale-95 disabled:opacity-50`}
                      title={option.formalLabel}
                    >
                      {option.icon}
                      <span className="text-xs font-medium text-center leading-tight">
                        {option.label}
                      </span>
                    </button>
                  ))}
                </div>

                {/* Apoio Section */}
                <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2">Pontos de Apoio</p>
                <div className="grid grid-cols-3 gap-2">
                  {apoioAlerts.map((option) => (
                    <button
                      key={option.type}
                      onClick={() => handleAlert(option.type)}
                      disabled={isSubmitting}
                      className={`flex flex-col items-center gap-1.5 p-3 rounded-xl ${option.color} text-white transition-all hover:scale-105 active:scale-95 disabled:opacity-50`}
                      title={option.formalLabel}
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
