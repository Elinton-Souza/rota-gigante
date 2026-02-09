import React from 'react';
import { motion } from 'framer-motion';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { ArrowLeft, Calculator, AlertTriangle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useAuth } from '@/contexts/AuthContext';
import { useFreightCalculator } from '@/hooks/useFreightCalculator';
import FreightCalculatorForm from '@/components/Freight/FreightCalculatorForm';
import FreightCostBreakdown from '@/components/Freight/FreightCostBreakdown';
import FreightSummaryCard from '@/components/Freight/FreightSummaryCard';
import ANTTReferenceCard from '@/components/Freight/ANTTReferenceCard';

const Freight: React.FC = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const importedDistance = searchParams.get('distance');
  const importedDestination = searchParams.get('destination');
  const { user, loading } = useAuth();
  const {
    input,
    result,
    vehicleData,
    updateInput,
    setDistance,
    resetInput,
    isVehicleConfigured,
  } = useFreightCalculator();

  // Pre-fill distance from route query params
  React.useEffect(() => {
    if (importedDistance) {
      setDistance(Number(importedDistance));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Redirect to auth if not logged in
  React.useEffect(() => {
    if (!loading && !user) {
      navigate('/auth');
    }
  }, [user, loading, navigate]);

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="animate-spin h-8 w-8 border-4 border-primary border-t-transparent rounded-full" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background safe-area-top safe-area-bottom">
      {/* Header */}
      <header className="sticky top-0 z-10 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 border-b">
        <div className="flex items-center gap-3 p-4">
          <Button
            variant="ghost"
            size="icon"
            onClick={() => navigate('/')}
          >
            <ArrowLeft className="h-5 w-5" />
          </Button>
          <div className="flex items-center gap-2">
            <Calculator className="h-5 w-5 text-primary" />
            <h1 className="text-lg font-semibold">Calculadora de Frete</h1>
          </div>
        </div>
      </header>

      <main className="p-4 pb-20 max-w-4xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="space-y-4"
        >
          {/* Alerta se veículo não configurado */}
          {!isVehicleConfigured && (
            <div className="p-4 rounded-xl bg-warning/10 border border-warning/30 flex items-start gap-3">
              <AlertTriangle className="h-5 w-5 text-warning shrink-0 mt-0.5" />
              <div>
                <p className="font-medium text-warning">Veículo não configurado</p>
                <p className="text-sm text-muted-foreground">
                  Configure seu caminhão para cálculos mais precisos de consumo e pedágios.
                </p>
                <Button
                  variant="link"
                  className="p-0 h-auto text-primary"
                  onClick={() => navigate('/vehicle')}
                >
                  Configurar veículo →
                </Button>
              </div>
            </div>
          )}

          {/* Layout responsivo */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {/* Coluna 1: Formulário */}
            <div className="space-y-4">
              <FreightCalculatorForm
                input={input}
                vehicleData={vehicleData}
                isVehicleConfigured={isVehicleConfigured}
                importedDestination={importedDestination}
                onUpdateInput={updateInput}
                onSetDistance={setDistance}
                onReset={resetInput}
              />

              {/* Referência ANTT */}
              <ANTTReferenceCard
                highlightAxles={vehicleData.axleCount}
                highlightCargoType={input.cargoType}
              />
            </div>

            {/* Coluna 2: Resultados */}
            <div className="space-y-4">
              {result ? (
                <>
                  <FreightSummaryCard
                    result={result}
                    offeredFreight={input.offeredFreight}
                  />
                  <FreightCostBreakdown
                    result={result}
                    distanceKm={input.distanceKm}
                  />
                </>
              ) : (
                <div className="p-8 rounded-xl border-2 border-dashed border-muted text-center">
                  <Calculator className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
                  <h3 className="font-medium text-lg mb-2">Preencha os dados</h3>
                  <p className="text-sm text-muted-foreground">
                    Informe a distância e o valor do frete para ver a análise de rentabilidade.
                  </p>
                </div>
              )}
            </div>
          </div>
        </motion.div>
      </main>
    </div>
  );
};

export default Freight;
