import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Checkbox } from '@/components/ui/checkbox';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Button } from '@/components/ui/button';
import { MapPin, Fuel, CircleDollarSign, RotateCcw, Truck, Route } from 'lucide-react';
import { CARGO_TYPE_FACTORS, type CargoType, DEFAULT_DIESEL_PRICE } from '@/lib/freightData';
import { Badge } from '@/components/ui/badge';
import type { FreightInput } from '@/hooks/useFreightCalculator';

interface FreightCalculatorFormProps {
  input: FreightInput;
  vehicleData: {
    axleCount: number;
    fuelConsumption: number;
  };
  isVehicleConfigured: boolean;
  importedDestination?: string | null;
  onUpdateInput: (updates: Partial<FreightInput>) => void;
  onSetDistance: (distance: number) => void;
  onReset: () => void;
}

const FreightCalculatorForm: React.FC<FreightCalculatorFormProps> = ({
  input,
  vehicleData,
  isVehicleConfigured,
  importedDestination,
  onUpdateInput,
  onSetDistance,
  onReset,
}) => {
  return (
    <Card>
      <CardHeader className="pb-4">
        <CardTitle className="flex items-center gap-2 text-lg">
          <MapPin className="h-5 w-5 text-primary" />
          Dados da Viagem
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Informações do veículo */}
        <div className="p-3 rounded-lg bg-muted/50 flex items-center gap-3">
          <Truck className="h-5 w-5 text-muted-foreground" />
          <div className="flex-1">
            <p className="text-sm font-medium">
              {vehicleData.axleCount} eixos • {vehicleData.fuelConsumption.toFixed(1)} km/l
            </p>
            <p className="text-xs text-muted-foreground">
              {isVehicleConfigured ? 'Dados do seu veículo' : 'Valores padrão (configure seu veículo)'}
            </p>
          </div>
        </div>

        {/* Imported route badge */}
        {importedDestination && input.distanceKm > 0 && (
          <div className="flex items-center gap-2 p-3 rounded-lg bg-primary/10 border border-primary/20">
            <Route className="h-4 w-4 text-primary shrink-0" />
            <span className="text-sm text-foreground">
              Rota para <strong>{importedDestination}</strong>
            </span>
            <Badge variant="secondary" className="ml-auto">
              {input.distanceKm} km
            </Badge>
          </div>
        )}

        {/* Distância */}
        <div className="space-y-2">
          <Label htmlFor="distance">Distância (km)</Label>
          <Input
            id="distance"
            type="number"
            min="0"
            step="1"
            placeholder="Ex: 450"
            value={input.distanceKm || ''}
            onChange={(e) => onSetDistance(Number(e.target.value))}
          />
        </div>

        {/* Tipo de Carga */}
        <div className="space-y-2">
          <Label htmlFor="cargoType">Tipo de Carga</Label>
          <Select
            value={input.cargoType}
            onValueChange={(value) => onUpdateInput({ cargoType: value as CargoType })}
          >
            <SelectTrigger id="cargoType">
              <SelectValue placeholder="Selecione o tipo de carga" />
            </SelectTrigger>
            <SelectContent>
              {CARGO_TYPE_FACTORS.map((cargo) => (
                <SelectItem key={cargo.id} value={cargo.id}>
                  <div className="flex flex-col">
                    <span>{cargo.name}</span>
                    <span className="text-xs text-muted-foreground">{cargo.description}</span>
                  </div>
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {/* Frete Oferecido */}
        <div className="space-y-2">
          <Label htmlFor="freight" className="flex items-center gap-2">
            <CircleDollarSign className="h-4 w-4" />
            Frete Oferecido (R$)
          </Label>
          <Input
            id="freight"
            type="number"
            min="0"
            step="100"
            placeholder="Ex: 2500"
            value={input.offeredFreight || ''}
            onChange={(e) => onUpdateInput({ offeredFreight: Number(e.target.value) })}
          />
        </div>

        {/* Preço do Diesel */}
        <div className="space-y-2">
          <Label htmlFor="diesel" className="flex items-center gap-2">
            <Fuel className="h-4 w-4" />
            Preço do Diesel (R$/litro)
          </Label>
          <Input
            id="diesel"
            type="number"
            min="0"
            step="0.01"
            placeholder={`Ex: ${DEFAULT_DIESEL_PRICE}`}
            value={input.dieselPricePerLiter || ''}
            onChange={(e) => onUpdateInput({ dieselPricePerLiter: Number(e.target.value) })}
          />
        </div>

        {/* Número de Pedágios */}
        <div className="space-y-2">
          <Label htmlFor="tolls">Praças de Pedágio</Label>
          <Input
            id="tolls"
            type="number"
            min="0"
            step="1"
            placeholder="Estimativa automática"
            value={input.tollCount || ''}
            onChange={(e) => onUpdateInput({ tollCount: Number(e.target.value) })}
          />
          <p className="text-xs text-muted-foreground">
            Estimativa baseada na distância. Ajuste se souber o valor exato.
          </p>
        </div>

        {/* Volta Vazia */}
        <div className="flex items-center space-x-2 pt-2">
          <Checkbox
            id="returnEmpty"
            checked={input.returnEmpty}
            onCheckedChange={(checked) => onUpdateInput({ returnEmpty: checked === true })}
          />
          <Label htmlFor="returnEmpty" className="text-sm font-normal cursor-pointer">
            Volta vazia (sem carga de retorno)
          </Label>
        </div>

        {/* Botão Reset */}
        <Button
          variant="outline"
          className="w-full mt-4"
          onClick={onReset}
        >
          <RotateCcw className="h-4 w-4 mr-2" />
          Limpar
        </Button>
      </CardContent>
    </Card>
  );
};

export default FreightCalculatorForm;
