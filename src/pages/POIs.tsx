import React from 'react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Fuel, Coffee, Scale, ParkingCircle, Utensils, Wrench } from 'lucide-react';
import { Button } from '@/components/ui/button';

const poiCategories = [
  { icon: Fuel, label: 'Postos de Combustível', description: 'Com pátio para caminhões', color: 'bg-success' },
  { icon: Coffee, label: 'Pontos de Descanso', description: 'Paradas e dormitórios', color: 'bg-info' },
  { icon: Scale, label: 'Balanças', description: 'Postos de fiscalização', color: 'bg-warning' },
  { icon: ParkingCircle, label: 'Estacionamentos', description: 'Seguros para veículos', color: 'bg-primary' },
  { icon: Utensils, label: 'Restaurantes', description: 'Comida de estrada', color: 'bg-destructive' },
  { icon: Wrench, label: 'Oficinas', description: 'Mecânica pesada', color: 'bg-muted-foreground' },
];

const POIs: React.FC = () => {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-background safe-area-top safe-area-bottom">
      {/* Header */}
      <div className="sticky top-0 bg-background/95 backdrop-blur-sm border-b border-border z-10">
        <div className="flex items-center gap-4 p-4">
          <Button
            variant="ghost"
            size="icon"
            onClick={() => navigate('/')}
          >
            <ArrowLeft className="h-5 w-5" />
          </Button>
          <div>
            <h1 className="text-lg font-bold text-foreground">Pontos de Interesse</h1>
            <p className="text-sm text-muted-foreground">Encontre locais úteis na rota</p>
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="p-4 space-y-3 max-w-lg mx-auto">
        {poiCategories.map((poi, index) => (
          <motion.button
            key={poi.label}
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: index * 0.1 }}
            className="w-full flex items-center gap-4 p-4 bg-card rounded-2xl shadow-sm border border-border hover:bg-accent transition-colors"
          >
            <div className={`h-12 w-12 rounded-xl ${poi.color} flex items-center justify-center`}>
              <poi.icon className="h-6 w-6 text-white" />
            </div>
            <div className="text-left">
              <p className="font-semibold text-foreground">{poi.label}</p>
              <p className="text-sm text-muted-foreground">{poi.description}</p>
            </div>
          </motion.button>
        ))}

        <p className="text-center text-xs text-muted-foreground pt-4">
          Os POIs serão exibidos no mapa durante a navegação
        </p>
      </div>
    </div>
  );
};

export default POIs;
