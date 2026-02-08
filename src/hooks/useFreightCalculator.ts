import { useState, useMemo, useCallback } from 'react';
import { useProfile } from '@/hooks/useProfile';
import {
  getCCDForAxles,
  getTollMultiplier,
  getCargoFactor,
  mapDatabaseCargoType,
  OPERATIONAL_COST_PER_KM,
  DEFAULT_DIESEL_PRICE,
  DEFAULT_FUEL_CONSUMPTION,
  DEFAULT_AXLE_COUNT,
  BASE_TOLL_VALUE,
  TOLL_PLAZAS_PER_100KM,
  type CargoType,
} from '@/lib/freightData';

export interface FreightInput {
  distanceKm: number;
  offeredFreight: number;
  dieselPricePerLiter: number;
  tollCount: number;
  returnEmpty: boolean;
  cargoType: CargoType;
}

export interface FreightResult {
  fuelCost: number;
  tollsCost: number;
  operationalCost: number;
  totalCost: number;
  anttMinimum: number;
  profit: number;
  profitMargin: number;
  isProfitable: boolean;
  isBelowANTT: boolean;
  recommendation: 'aceitar' | 'negociar' | 'recusar';
  costPerKm: number;
  revenuePerKm: number;
}

const defaultInput: FreightInput = {
  distanceKm: 0,
  offeredFreight: 0,
  dieselPricePerLiter: DEFAULT_DIESEL_PRICE,
  tollCount: 0,
  returnEmpty: false,
  cargoType: 'geral',
};

export const useFreightCalculator = () => {
  const { veiculo } = useProfile();
  const [input, setInput] = useState<FreightInput>(defaultInput);

  // Dados do veículo cadastrado ou valores padrão
  const vehicleData = useMemo(() => ({
    axleCount: veiculo?.numero_eixos ?? DEFAULT_AXLE_COUNT,
    fuelConsumption: veiculo?.consumo_combustivel ?? DEFAULT_FUEL_CONSUMPTION,
    cargoType: mapDatabaseCargoType(null), // Will be overridden by form input
  }), [veiculo]);

  // Estimar número de praças de pedágio baseado na distância
  const estimateTollCount = useCallback((distanceKm: number): number => {
    return Math.round((distanceKm / 100) * TOLL_PLAZAS_PER_100KM);
  }, []);

  // Atualizar input
  const updateInput = useCallback((updates: Partial<FreightInput>) => {
    setInput(prev => ({ ...prev, ...updates }));
  }, []);

  // Atualizar distância e estimar pedágios automaticamente
  const setDistance = useCallback((distanceKm: number) => {
    const estimatedTolls = estimateTollCount(distanceKm);
    setInput(prev => ({
      ...prev,
      distanceKm,
      tollCount: prev.tollCount === 0 ? estimatedTolls : prev.tollCount,
    }));
  }, [estimateTollCount]);

  // Resetar formulário
  const resetInput = useCallback(() => {
    setInput(defaultInput);
  }, []);

  // Calcular resultado
  const result = useMemo((): FreightResult | null => {
    if (input.distanceKm <= 0) return null;

    const { distanceKm, offeredFreight, dieselPricePerLiter, tollCount, returnEmpty, cargoType } = input;
    const { axleCount, fuelConsumption } = vehicleData;

    // Distância efetiva (ida + volta vazia se aplicável)
    const effectiveDistance = returnEmpty ? distanceKm * 2 : distanceKm;

    // 1. Custo de combustível
    const fuelCost = (effectiveDistance / fuelConsumption) * dieselPricePerLiter;

    // 2. Custo de pedágios (por eixo)
    const tollMultiplier = getTollMultiplier(axleCount);
    const tollsOneWay = tollCount * BASE_TOLL_VALUE * tollMultiplier;
    const tollsCost = returnEmpty ? tollsOneWay * 2 : tollsOneWay;

    // 3. Custos operacionais (pneus, manutenção, depreciação)
    const operationalCost = effectiveDistance * OPERATIONAL_COST_PER_KM;

    // 4. Custo total
    const totalCost = fuelCost + tollsCost + operationalCost;

    // 5. Piso mínimo ANTT
    const ccd = getCCDForAxles(axleCount);
    const cargoFactor = getCargoFactor(cargoType);
    const anttMinimum = distanceKm * ccd * cargoFactor;

    // 6. Análise de rentabilidade
    const profit = offeredFreight - totalCost;
    const profitMargin = offeredFreight > 0 ? (profit / offeredFreight) * 100 : 0;
    const isProfitable = profit > 0;
    const isBelowANTT = offeredFreight > 0 && offeredFreight < anttMinimum;

    // 7. Recomendação
    let recommendation: 'aceitar' | 'negociar' | 'recusar';
    if (offeredFreight === 0) {
      recommendation = 'negociar';
    } else if (isBelowANTT) {
      recommendation = 'recusar';
    } else if (profitMargin < 15) {
      recommendation = 'negociar';
    } else if (profitMargin >= 15 && isProfitable) {
      recommendation = 'aceitar';
    } else {
      recommendation = 'recusar';
    }

    // 8. Métricas por km
    const costPerKm = distanceKm > 0 ? totalCost / distanceKm : 0;
    const revenuePerKm = distanceKm > 0 ? offeredFreight / distanceKm : 0;

    return {
      fuelCost,
      tollsCost,
      operationalCost,
      totalCost,
      anttMinimum,
      profit,
      profitMargin,
      isProfitable,
      isBelowANTT,
      recommendation,
      costPerKm,
      revenuePerKm,
    };
  }, [input, vehicleData]);

  return {
    input,
    result,
    vehicleData,
    updateInput,
    setDistance,
    resetInput,
    estimateTollCount,
    isVehicleConfigured: !!(veiculo?.numero_eixos && veiculo?.consumo_combustivel),
  };
};
