import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Truck, Ruler, Weight, Box, Save, Fuel, ArrowUp, ArrowLeftRight, MoveHorizontal, ShieldCheck, Check, AlertTriangle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useProfile } from '@/hooks/useProfile';
import { toast } from 'sonner';
import type { Database } from '@/integrations/supabase/types';

type CargoType = Database['public']['Enums']['cargo_type'];

const cargoTypes: { value: CargoType; label: string; icon: string }[] = [
  { value: 'comum', label: 'Carga Comum', icon: '📦' },
  { value: 'perigosa', label: 'Carga Perigosa', icon: '☢️' },
  { value: 'inflamavel', label: 'Carga Inflamável', icon: '🔥' },
  { value: 'refrigerada', label: 'Carga Refrigerada', icon: '❄️' },
  { value: 'viva', label: 'Carga Viva', icon: '🐄' },
];

const Vehicle: React.FC = () => {
  const navigate = useNavigate();
  const { profile, updateProfile, isUpdating, isLoading } = useProfile();

  const [vehicleName, setVehicleName] = useState('');
  const [height, setHeight] = useState('');
  const [width, setWidth] = useState('');
  const [length, setLength] = useState('');
  const [weight, setWeight] = useState('');
  const [cargoType, setCargoType] = useState<CargoType>('comum');
  const [axleCount, setAxleCount] = useState('2');
  const [fuelConsumption, setFuelConsumption] = useState('');
  const [showSuccess, setShowSuccess] = useState(false);

  useEffect(() => {
    if (profile) {
      setVehicleName(profile.vehicle_name || '');
      setHeight(profile.vehicle_height?.toString() || '');
      setWidth(profile.vehicle_width?.toString() || '');
      setLength(profile.vehicle_length?.toString() || '');
      setWeight(profile.vehicle_weight?.toString() || '');
      setCargoType(profile.cargo_type || 'comum');
      setAxleCount(profile.axle_count?.toString() || '2');
      setFuelConsumption(profile.fuel_consumption?.toString() || '');
    }
  }, [profile]);

  const handleNumberInput = (value: string, setter: (v: string) => void) => {
    // Allow only numbers and comma/dot for decimals
    const sanitized = value.replace(/[^\d.,]/g, '').replace(',', '.');
    setter(sanitized);
  };

  const handleSave = () => {
    if (!height || !width || !length || !weight) {
      toast.error('Preencha todas as dimensões do veículo');
      return;
    }

    updateProfile({
      vehicle_name: vehicleName || null,
      vehicle_height: parseFloat(height),
      vehicle_width: parseFloat(width),
      vehicle_length: parseFloat(length),
      vehicle_weight: parseFloat(weight),
      cargo_type: cargoType,
      axle_count: parseInt(axleCount),
      fuel_consumption: fuelConsumption ? parseFloat(fuelConsumption) : null,
    });

    setShowSuccess(true);
    setTimeout(() => setShowSuccess(false), 3000);
  };

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="animate-pulse">
          <Truck className="h-12 w-12 text-primary" />
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background safe-area-top safe-area-bottom">
      {/* Success Overlay */}
      <AnimatePresence>
        {showSuccess && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-background/80 backdrop-blur-sm"
          >
            <motion.div
              initial={{ scale: 0.5, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.5, opacity: 0 }}
              className="text-center p-8"
            >
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ delay: 0.2, type: 'spring', stiffness: 200 }}
                className="h-20 w-20 rounded-full bg-success mx-auto mb-4 flex items-center justify-center"
              >
                <Check className="h-10 w-10 text-success-foreground" />
              </motion.div>
              <h2 className="text-xl font-bold text-foreground mb-2">
                Perfil do Gigante atualizado!
              </h2>
              <p className="text-muted-foreground">
                Calculando rotas seguras para você.
              </p>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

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
          <div className="flex-1">
            <h1 className="text-lg font-bold text-foreground">Configurar Meu Gigante</h1>
            <p className="text-sm text-muted-foreground">Rota Gigante</p>
          </div>
          <Button
            variant="touch"
            size="sm"
            onClick={handleSave}
            disabled={isUpdating}
          >
            <Save className="h-4 w-4 mr-2" />
            Salvar
          </Button>
        </div>
      </div>

      {/* Content */}
      <div className="p-4 space-y-6 max-w-lg mx-auto pb-20">
        {/* Safety Info Card */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-warning/10 border border-warning/30 rounded-2xl p-4"
        >
          <div className="flex gap-3">
            <div className="h-10 w-10 rounded-xl bg-warning flex items-center justify-center flex-shrink-0">
              <ShieldCheck className="h-5 w-5 text-warning-foreground" />
            </div>
            <div>
              <h2 className="font-semibold text-foreground mb-1">Sua segurança depende da precisão</h2>
              <p className="text-sm text-muted-foreground leading-relaxed">
                As medidas abaixo definem por onde você pode passar. Meça com atenção, considerando a carga atual, para evitar multas, danos ao veículo ou interdições de vias.
              </p>
            </div>
          </div>
        </motion.div>

        {/* Vehicle Name */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="bg-card rounded-2xl p-4 shadow-sm border border-border"
        >
          <div className="flex items-center gap-3 mb-4">
            <div className="h-10 w-10 rounded-xl bg-primary/10 flex items-center justify-center">
              <Truck className="h-5 w-5 text-primary" />
            </div>
            <div>
              <h2 className="font-semibold text-foreground">Identificação</h2>
              <p className="text-xs text-muted-foreground">Nome do seu veículo</p>
            </div>
          </div>
          <Input
            placeholder="Ex: Scania R450"
            value={vehicleName}
            onChange={(e) => setVehicleName(e.target.value)}
            className="h-12"
          />
        </motion.div>

        {/* Dimensions */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.15 }}
          className="bg-card rounded-2xl p-4 shadow-sm border border-border"
        >
          <div className="flex items-center gap-3 mb-4">
            <div className="h-10 w-10 rounded-xl bg-warning/10 flex items-center justify-center">
              <Ruler className="h-5 w-5 text-warning" />
            </div>
            <div>
              <h2 className="font-semibold text-foreground">Dimensões</h2>
              <p className="text-xs text-muted-foreground">Medidas em metros</p>
            </div>
          </div>

          <div className="space-y-4">
            {/* Height */}
            <div className="space-y-2">
              <div className="flex items-center gap-2">
                <ArrowUp className="h-4 w-4 text-warning" />
                <Label className="text-sm font-medium">Altura Máxima</Label>
              </div>
              <div className="flex items-center gap-2">
                <Input
                  type="text"
                  inputMode="decimal"
                  placeholder="4.40"
                  value={height}
                  onChange={(e) => handleNumberInput(e.target.value, setHeight)}
                  className="h-12 font-mono text-lg"
                />
                <span className="text-muted-foreground font-medium w-8">m</span>
              </div>
              <p className="text-xs text-muted-foreground">Fundamental para viadutos e fiação</p>
            </div>

            {/* Width */}
            <div className="space-y-2">
              <div className="flex items-center gap-2">
                <ArrowLeftRight className="h-4 w-4 text-warning" />
                <Label className="text-sm font-medium">Largura Total</Label>
              </div>
              <div className="flex items-center gap-2">
                <Input
                  type="text"
                  inputMode="decimal"
                  placeholder="2.60"
                  value={width}
                  onChange={(e) => handleNumberInput(e.target.value, setWidth)}
                  className="h-12 font-mono text-lg"
                />
                <span className="text-muted-foreground font-medium w-8">m</span>
              </div>
              <p className="text-xs text-muted-foreground">Para ruas estreitas e túneis</p>
            </div>

            {/* Length */}
            <div className="space-y-2">
              <div className="flex items-center gap-2">
                <MoveHorizontal className="h-4 w-4 text-warning" />
                <Label className="text-sm font-medium">Comprimento Total</Label>
              </div>
              <div className="flex items-center gap-2">
                <Input
                  type="text"
                  inputMode="decimal"
                  placeholder="18.60"
                  value={length}
                  onChange={(e) => handleNumberInput(e.target.value, setLength)}
                  className="h-12 font-mono text-lg"
                />
                <span className="text-muted-foreground font-medium w-8">m</span>
              </div>
              <p className="text-xs text-muted-foreground">Para avaliar curvas e esquinas</p>
            </div>
          </div>
        </motion.div>

        {/* Weight */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="bg-card rounded-2xl p-4 shadow-sm border border-border"
        >
          <div className="flex items-center gap-3 mb-4">
            <div className="h-10 w-10 rounded-xl bg-destructive/10 flex items-center justify-center">
              <Weight className="h-5 w-5 text-destructive" />
            </div>
            <div>
              <h2 className="font-semibold text-foreground">Peso Bruto Total (PBT)</h2>
              <p className="text-xs text-muted-foreground">Para pontes e limites de pavimento</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Input
              type="text"
              inputMode="decimal"
              placeholder="45000"
              value={weight}
              onChange={(e) => handleNumberInput(e.target.value, setWeight)}
              className="h-12 font-mono text-lg"
            />
            <span className="text-muted-foreground font-medium w-8">kg</span>
          </div>
        </motion.div>

        {/* Cargo Type & Axles */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.25 }}
          className="bg-card rounded-2xl p-4 shadow-sm border border-border"
        >
          <div className="flex items-center gap-3 mb-4">
            <div className="h-10 w-10 rounded-xl bg-info/10 flex items-center justify-center">
              <Box className="h-5 w-5 text-info" />
            </div>
            <div>
              <h2 className="font-semibold text-foreground">Carga e Eixos</h2>
              <p className="text-xs text-muted-foreground">Para cálculo de pedágio e restrições</p>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-2">
              <Label className="text-xs">Tipo de Carga</Label>
              <Select value={cargoType} onValueChange={(v) => setCargoType(v as CargoType)}>
                <SelectTrigger className="h-12">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {cargoTypes.map((type) => (
                    <SelectItem key={type.value} value={type.value}>
                      <span className="mr-2">{type.icon}</span>
                      {type.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label className="text-xs">Nº de Eixos</Label>
              <Select value={axleCount} onValueChange={setAxleCount}>
                <SelectTrigger className="h-12">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {[2, 3, 4, 5, 6, 7, 8, 9].map((n) => (
                    <SelectItem key={n} value={n.toString()}>
                      {n} eixos
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
        </motion.div>

        {/* Fuel Consumption */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="bg-card rounded-2xl p-4 shadow-sm border border-border"
        >
          <div className="flex items-center gap-3 mb-4">
            <div className="h-10 w-10 rounded-xl bg-success/10 flex items-center justify-center">
              <Fuel className="h-5 w-5 text-success" />
            </div>
            <div>
              <h2 className="font-semibold text-foreground">Consumo Médio</h2>
              <p className="text-xs text-muted-foreground">Para cálculo de custos de viagem</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Input
              type="text"
              inputMode="decimal"
              placeholder="2.5"
              value={fuelConsumption}
              onChange={(e) => handleNumberInput(e.target.value, setFuelConsumption)}
              className="h-12 font-mono text-lg"
            />
            <span className="text-muted-foreground font-medium whitespace-nowrap">km/l</span>
          </div>
        </motion.div>

        {/* Vehicle Preview */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.35 }}
          className="bg-gradient-to-br from-primary to-primary/80 rounded-2xl p-4 text-primary-foreground"
        >
          <div className="flex items-center gap-3 mb-4">
            <Truck className="h-6 w-6" />
            <h2 className="font-semibold">Resumo do Gigante</h2>
          </div>
          <div className="grid grid-cols-2 gap-3 text-sm">
            <div className="bg-primary-foreground/10 rounded-lg p-3">
              <p className="text-primary-foreground/70 text-xs">Altura</p>
              <p className="font-mono font-bold">{height || '--'} m</p>
            </div>
            <div className="bg-primary-foreground/10 rounded-lg p-3">
              <p className="text-primary-foreground/70 text-xs">Largura</p>
              <p className="font-mono font-bold">{width || '--'} m</p>
            </div>
            <div className="bg-primary-foreground/10 rounded-lg p-3">
              <p className="text-primary-foreground/70 text-xs">Comprimento</p>
              <p className="font-mono font-bold">{length || '--'} m</p>
            </div>
            <div className="bg-primary-foreground/10 rounded-lg p-3">
              <p className="text-primary-foreground/70 text-xs">Peso (PBT)</p>
              <p className="font-mono font-bold">{weight ? `${(parseFloat(weight)/1000).toFixed(1)}t` : '--'}</p>
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  );
};

export default Vehicle;
