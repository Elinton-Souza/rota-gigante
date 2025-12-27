import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Truck, Ruler, Weight, Box, Settings2, Save, Fuel } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useProfile } from '@/hooks/useProfile';
import { toast } from 'sonner';
import type { Database } from '@/integrations/supabase/types';

type CargoType = Database['public']['Enums']['cargo_type'];

const cargoTypes: { value: CargoType; label: string }[] = [
  { value: 'comum', label: 'Carga Comum' },
  { value: 'perigosa', label: 'Carga Perigosa' },
  { value: 'inflamavel', label: 'Carga Inflamável' },
  { value: 'refrigerada', label: 'Carga Refrigerada' },
  { value: 'viva', label: 'Carga Viva' },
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
            <h1 className="text-lg font-bold text-foreground">Meu Gigante</h1>
            <p className="text-sm text-muted-foreground">Configure seu veículo</p>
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
      <div className="p-4 space-y-6 max-w-lg mx-auto">
        {/* Vehicle Name */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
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
          transition={{ delay: 0.1 }}
          className="bg-card rounded-2xl p-4 shadow-sm border border-border"
        >
          <div className="flex items-center gap-3 mb-4">
            <div className="h-10 w-10 rounded-xl bg-warning/10 flex items-center justify-center">
              <Ruler className="h-5 w-5 text-warning" />
            </div>
            <div>
              <h2 className="font-semibold text-foreground">Dimensões</h2>
              <p className="text-xs text-muted-foreground">Em metros</p>
            </div>
          </div>
          <div className="grid grid-cols-3 gap-3">
            <div className="space-y-2">
              <Label className="text-xs">Altura</Label>
              <Input
                type="number"
                step="0.01"
                placeholder="4.40"
                value={height}
                onChange={(e) => setHeight(e.target.value)}
                className="h-12 text-center font-mono"
              />
            </div>
            <div className="space-y-2">
              <Label className="text-xs">Largura</Label>
              <Input
                type="number"
                step="0.01"
                placeholder="2.60"
                value={width}
                onChange={(e) => setWidth(e.target.value)}
                className="h-12 text-center font-mono"
              />
            </div>
            <div className="space-y-2">
              <Label className="text-xs">Comprimento</Label>
              <Input
                type="number"
                step="0.01"
                placeholder="18.60"
                value={length}
                onChange={(e) => setLength(e.target.value)}
                className="h-12 text-center font-mono"
              />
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
              <h2 className="font-semibold text-foreground">Peso (PBT)</h2>
              <p className="text-xs text-muted-foreground">Peso Bruto Total em kg</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <Input
              type="number"
              placeholder="45000"
              value={weight}
              onChange={(e) => setWeight(e.target.value)}
              className="h-12 font-mono"
            />
            <span className="text-muted-foreground font-medium">kg</span>
          </div>
        </motion.div>

        {/* Cargo Type & Axles */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="bg-card rounded-2xl p-4 shadow-sm border border-border"
        >
          <div className="flex items-center gap-3 mb-4">
            <div className="h-10 w-10 rounded-xl bg-info/10 flex items-center justify-center">
              <Box className="h-5 w-5 text-info" />
            </div>
            <div>
              <h2 className="font-semibold text-foreground">Carga e Eixos</h2>
              <p className="text-xs text-muted-foreground">Tipo de carga e número de eixos</p>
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
          transition={{ delay: 0.4 }}
          className="bg-card rounded-2xl p-4 shadow-sm border border-border"
        >
          <div className="flex items-center gap-3 mb-4">
            <div className="h-10 w-10 rounded-xl bg-success/10 flex items-center justify-center">
              <Fuel className="h-5 w-5 text-success" />
            </div>
            <div>
              <h2 className="font-semibold text-foreground">Consumo Médio</h2>
              <p className="text-xs text-muted-foreground">Para cálculo de custos</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <Input
              type="number"
              step="0.1"
              placeholder="2.5"
              value={fuelConsumption}
              onChange={(e) => setFuelConsumption(e.target.value)}
              className="h-12 font-mono"
            />
            <span className="text-muted-foreground font-medium">km/l</span>
          </div>
        </motion.div>
      </div>
    </div>
  );
};

export default Vehicle;
