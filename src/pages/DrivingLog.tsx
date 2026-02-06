import React from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowLeft, FileText, Download } from 'lucide-react';
import { Button } from '@/components/ui/button';
import DrivingStatusCard from '@/components/DrivingLog/DrivingStatusCard';
import DrivingLogHistory from '@/components/DrivingLog/DrivingLogHistory';
import { useAuth } from '@/contexts/AuthContext';
import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';

const DrivingLog: React.FC = () => {
  const navigate = useNavigate();
  const { user, loading } = useAuth();

  // Redirect if not logged in
  React.useEffect(() => {
    if (!loading && !user) {
      navigate('/auth');
    }
  }, [user, loading, navigate]);

  if (loading || !user) {
    return null;
  }

  const today = format(new Date(), "EEEE, d 'de' MMMM", { locale: ptBR });

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="min-h-screen bg-background"
    >
      {/* Header */}
      <header className="sticky top-0 z-10 bg-card border-b border-border safe-area-top">
        <div className="flex items-center gap-4 p-4">
          <Button
            variant="ghost"
            size="icon"
            onClick={() => navigate('/')}
            className="flex-shrink-0"
          >
            <ArrowLeft className="h-5 w-5" />
          </Button>
          <div className="flex-1">
            <h1 className="text-xl font-bold text-foreground">Diário de Bordo</h1>
            <p className="text-sm text-muted-foreground capitalize">{today}</p>
          </div>
          <Button variant="outline" size="icon" title="Exportar relatório">
            <Download className="h-5 w-5" />
          </Button>
        </div>
      </header>

      {/* Content */}
      <main className="p-4 space-y-4 pb-24">
        {/* Info Banner */}
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-info/10 border border-info/20 rounded-xl p-4 flex items-start gap-3"
        >
          <FileText className="h-5 w-5 text-info flex-shrink-0 mt-0.5" />
          <div>
            <h3 className="font-semibold text-foreground text-sm">Lei 13.103/2015</h3>
            <p className="text-xs text-muted-foreground mt-1">
              Registramos automaticamente sua jornada para cumprir a legislação.
              Máximo 5h30 de direção contínua, com pausa obrigatória de 30 minutos.
              Limite de 10 horas diárias de direção.
            </p>
          </div>
        </motion.div>

        {/* Driving Status */}
        <DrivingStatusCard />

        {/* History */}
        <DrivingLogHistory />

        {/* Legal Disclaimer */}
        <div className="text-xs text-muted-foreground text-center px-4 py-6">
          <p>
            Este diário de bordo digital é uma ferramenta auxiliar de controle de jornada.
            Mantenha também os registros físicos exigidos pela fiscalização.
          </p>
        </div>
      </main>
    </motion.div>
  );
};

export default DrivingLog;
