// Dados da tabela ANTT e constantes para cálculo de frete
// Baseado na Resolução ANTT 6.064/2024

export type CargoType = 'geral' | 'granel_solido' | 'frigorificada' | 'perigosa' | 'conteinerizada' | 'neogranel';

export interface CargoTypeInfo {
  id: CargoType;
  name: string;
  factor: number;
  description: string;
}

// Fatores de ajuste por tipo de carga (Tabela ANTT)
export const CARGO_TYPE_FACTORS: CargoTypeInfo[] = [
  { id: 'geral', name: 'Carga Geral', factor: 1.00, description: 'Carga paletizada, embalada' },
  { id: 'granel_solido', name: 'Granel Sólido', factor: 0.95, description: 'Grãos, minérios, fertilizantes' },
  { id: 'frigorificada', name: 'Frigorificada', factor: 1.15, description: 'Carnes, congelados, perecíveis' },
  { id: 'perigosa', name: 'Perigosa', factor: 1.25, description: 'Químicos, inflamáveis, explosivos' },
  { id: 'conteinerizada', name: 'Conteinerizada', factor: 1.10, description: 'Contêineres marítimos' },
  { id: 'neogranel', name: 'Neogranel', factor: 1.00, description: 'Bigbags, sacaria' },
];

// CCD - Custo por km Despachado por número de eixos (valores em R$/km)
// Tabela A - Operação Lotação Completa (valores 2024/2025)
export const CCD_BY_AXLES: Record<number, number> = {
  2: 4.08,
  3: 4.41,
  4: 4.74,
  5: 5.07,
  6: 5.40,
  7: 5.73,
  8: 5.89,
  9: 6.06,
};

// Multiplicadores de pedágio por número de eixos
export const TOLL_MULTIPLIERS: Record<number, number> = {
  2: 1.0,
  3: 1.5,
  4: 2.0,
  5: 2.5,
  6: 3.0,
  7: 3.5,
  8: 4.0,
  9: 4.5,
};

// Valor base médio de pedágio por praça (R$)
export const BASE_TOLL_VALUE = 8.50;

// Custo operacional por km (pneus, manutenção, depreciação, INSS)
export const OPERATIONAL_COST_PER_KM = 0.35;

// Preço médio do diesel (pode ser atualizado pelo usuário)
export const DEFAULT_DIESEL_PRICE = 6.35;

// Consumo médio padrão se não configurado (km/l)
export const DEFAULT_FUEL_CONSUMPTION = 2.5;

// Número de eixos padrão se não configurado
export const DEFAULT_AXLE_COUNT = 6;

// Número estimado de praças de pedágio por 100km (média BR)
export const TOLL_PLAZAS_PER_100KM = 1.2;

// Função auxiliar para obter CCD baseado no número de eixos
export function getCCDForAxles(axles: number): number {
  if (axles <= 2) return CCD_BY_AXLES[2];
  if (axles >= 9) return CCD_BY_AXLES[9];
  return CCD_BY_AXLES[axles] ?? CCD_BY_AXLES[6];
}

// Função auxiliar para obter multiplicador de pedágio
export function getTollMultiplier(axles: number): number {
  if (axles <= 2) return TOLL_MULTIPLIERS[2];
  if (axles >= 9) return TOLL_MULTIPLIERS[9];
  return TOLL_MULTIPLIERS[axles] ?? TOLL_MULTIPLIERS[6];
}

// Função auxiliar para obter fator de carga
export function getCargoFactor(cargoType: CargoType): number {
  const cargo = CARGO_TYPE_FACTORS.find(c => c.id === cargoType);
  return cargo?.factor ?? 1.0;
}

// Mapear tipo_carga do banco para CargoType
export function mapDatabaseCargoType(dbType: string | null): CargoType {
  const mapping: Record<string, CargoType> = {
    'comum': 'geral',
    'perigosa': 'perigosa',
    'inflamavel': 'perigosa',
    'refrigerada': 'frigorificada',
    'viva': 'geral',
  };
  return mapping[dbType ?? ''] ?? 'geral';
}

// Formatar valor em Reais
export function formatCurrency(value: number): string {
  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL',
  }).format(value);
}

// Formatar percentual
export function formatPercentage(value: number): string {
  return new Intl.NumberFormat('pt-BR', {
    style: 'percent',
    minimumFractionDigits: 1,
    maximumFractionDigits: 1,
  }).format(value / 100);
}
